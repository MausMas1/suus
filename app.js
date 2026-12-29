import {films,price,banks,bankKey,seats,oldLayout,movie,items,sum,fresh,valid,busySeats,openDB,readAll,book,update,clearOrders} from './store.js'
import {icon,img,esc,currency,number,btn,label,sparks,sound,toggleSound,effect,confetti} from './ui.js'

import {places,cinema,findPlace,placeOf,goodsFor,isMovieOrder,names,playNames} from './places.js'
import {cards} from './cards.js'
import {notebook} from './notes.js'

const $ = selector => document.querySelector(selector)
const main = $('#stage'), dialog = $('#dialog')
const basketKey = 'suus-winkelmand-1'
const find = id => orders.find(o=>o.id===Number(id))
const heading = text => `<h1 tabindex="-1">${sparks}<span>${text}</span>${sparks}</h1>`
const back = (txt='Terug') => btn('back',icon('back')+txt,'glass back')
const pagebar = (title,txt,action='') => `<div class="pagebar">${back(txt)}${heading(title)}${action}</div>`
const pill = (text,kind='') => `<span class="pill ${kind}">${text}</span>`
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('suus-kassa') : null
let basket=fresh(), orders=[], page='town', venue='', previous='town', beforeNotes='town', activeId, query='', filter='all'
let payment=null, change=null, clearing=[], saving=false, offlineReady=false, ready=false
let toastTimer, promptInstall, migrated=false, paidExisting=false, cardPlace
const lastCard=new Map()
const bookView=notebook({back,notice,modal})
const shop=()=>findPlace(venue)
const homeOf=id=>id===cinema?'home':id?'snacks':'town'
const sales=()=>orders.filter(o=>!venue||placeOf(o).id===venue)
const reservations=()=>orders.filter(o=>o.film && isMovieOrder(o))
const banner=(id,cls='')=>img('plekken/'+id,cls)
const picture=(p,f)=>img(p.id===cinema?f.id:'spullen/'+f.id)
const choice=list=>list[Math.floor(Math.random()*list.length)]
const isCounter=()=>['seats','snacks','pay'].includes(page)

function notice(text, ms=2600) {
  const box=$('#toast')
  clearTimeout(toastTimer)
  box.textContent = text
  box.classList.add('visible')
  toastTimer=setTimeout(()=>box.classList.remove('visible'),ms)
}
function keep() {
  try {
    if(isCounter()) sessionStorage.setItem(basketKey,JSON.stringify({page,basket}))
    else if(['home','town'].includes(page)||(page==='success'&&!paidExisting)) sessionStorage.removeItem(basketKey)
  } catch {}
}
function restore() {
  try {
    const draft=JSON.parse(sessionStorage.getItem(basketKey))
    if (draft?.basket && Array.isArray(draft.basket.seats) && oldLayout(draft.basket)) {
      draft.basket.seats=[]
      migrated=true
    }
    if (!draft || !valid(draft.basket) || !['seats','snacks','pay'].includes(draft.page)) return
    page=draft.page; basket={...fresh(),...draft.basket}
    venue=basket.place
    if(basket.film) {
      const taken=busySeats(orders,basket.film,basket.time)
      basket.seats=basket.seats.filter(s=>!taken.has(s))
      if(!basket.seats.length) page='seats'
    } else if(!sum(basket)) page='snacks'
  } catch {}
}

function updateHeader() {
  const town=!venue, writing=page==='notes', p=shop()
  const brand=$('#brand')
  const logo=writing?img('spullen/boek'):town||venue===cinema?img('pop'):banner(p.id,'round-host')
  const shopname=writing?'Notitieboek':town?'Speelstad':p.name
  brand.innerHTML=logo+`<span class="wordmark"><b>Suze &amp; Lilou</b> ${shopname}</span>`
  brand.setAttribute('aria-label','Suze & Lilou · '+shopname+', naar Speelstad')
  $('#notes').hidden=writing
  $('#idea').hidden=writing
  $('#idea').innerHTML=icon(town?'dice':'game')+'<span>'+(town?'Verras me!':'Speelkaart')+'</span>'
  $('#idea').setAttribute('aria-label',town?'Verras me met een speelkaart':'Speelkaart voor '+p.name)
  const title=venue===cinema?'Reserveringen':town?'Alle bonnen':'Bonnen'
  $('#bookings').hidden=writing
  $('#bookings').innerHTML=icon('ticket')+'<span>'+title+'</span>'
  $('#bookings').setAttribute('aria-label',title)
  $('#bookings').setAttribute('aria-pressed',String(['orders','ticket'].includes(page)))
  $('#audio').setAttribute('aria-label',sound?'Geluid uitzetten':'Geluid aanzetten')
  $('#audio').setAttribute('aria-pressed',String(sound))
  $('#audio').innerHTML=icon(sound?'sound':'mute')
  $('#screen').hidden=!document.fullscreenEnabled
  $('#screen').innerHTML=icon(document.fullscreenElement?'shrink':'expand')
  $('#screen').setAttribute('aria-label',document.fullscreenElement?'Volledig scherm sluiten':'Volledig scherm')
}
function townScreen() {
  return `<section class="town">
    ${heading('Wat spelen we vandaag?')}
    <div class="places">${places.map(p=>btn('enter',`${banner(p.id)}
      <span>${p.name}</span>`,'place place-'+p.id,`data-place="${p.id}" ${label(p.name)}`)).join('')}</div>
    <div class="town-footer">
      <button class="offline" data-do="info"></button>
      ${btn('print',icon('print')+'Knipvellen','small-link')}
    </div>
  </section>`
}
function playCard(another=false) {
  const id=venue||choice(places.filter(p=>p.id!==cardPlace)).id
  const p=findPlace(id), pack=cards[id]
  cardPlace=id
  const which=((lastCard.get(id)??(venue?-1:Math.floor(Math.random()*pack.length)))+1)%pack.length
  lastCard.set(id,which)
  const story=pack[which]
  modal(story.title,`<div class="story">
    <div class="host">${banner(id)}<div><strong>${p.name}</strong><span>Speel mee met ${p.host}</span></div></div>
    <p class="need"><b>Nodig</b> · ${story.gear}</p>
    <ol>${story.steps.map(step=>`<li>${step}</li>`).join('')}</ol>
    <p class="away">${icon('spark')} Leg de tablet weg en speel samen!</p>
    <div class="actions">${btn('idea',icon('dice')+'Andere kaart')}
      ${venue?btn('close','Spelen!'+icon('check'),'primary'):btn('enter','Open '+p.name+icon('arrow'),'primary','data-place="'+id+'"')}
    </div></div>`,'card-modal')
  if(another) dialog.querySelector('[data-do=idea]').focus({preventScroll:true})
}
function printInfo() {
  modal('Knippen en spelen',`<p>Iedere speelplek heeft een eigen vel met vier spelletjes, prijskaartjes en spulletjes voor je winkel.</p>
    <p>Print je favoriete blad. Op blad 10 vind je speelgeld en een speelpas.</p>
    <div class="actions">${btn('close','Terug')}<a class="primary" href="./speelkaarten.pdf" target="_blank" rel="noopener">${icon('print')} Open knipvellen</a></div>`)
}
function timeButtons(f,act='slot') {
  return f.times.map(t=>{
    const free=seats.length-busySeats(orders,f.id,t).size
    const chosen=act==='changeTime' && t===basket.time
    return btn(act,`<span>${t}</span>${free?'':'<small>Vol</small>'}`,`time ${chosen?'selected':''}`,
      `data-film="${f.id}" data-time="${t}" ${label(f.name+' om '+t+(free?'':', uitverkocht'))} ${free?'':'disabled'}${chosen?' aria-pressed="true"':''}`)
  }).join('')
}
function homeScreen() {
  return `<section class="home">
    <div class="home-title">${back("Speelstad")}${heading('Kies een film')}<p>Tik op een tijd om stoelen te kiezen</p></div>
    <div class="billboard">
      ${films.map(f=>`<article class="poster ${f.id}" aria-label="${f.name}">
        ${btn('movie',img(f.id),'movie-button',`data-film="${f.id}" ${label('Kies een tijd voor '+f.name)}`)}
        <div class="film-info">
          <div class="movie-meta"><span>${icon('clock')}${f.duration} min</span><i></i><span>${icon('ticket')}${currency(price)} per kaartje</span></div>
          <div class="times">${timeButtons(f)}</div>
        </div></article>`).join('')}
    </div>
    <div class="only-snacks">${btn('snackOnly',`<span class="treats">${img('cola')}${img('popcorn')}</span>Alleen snacks${icon('right')}`,'glass extra')}</div>
  </section>`
}
function status() {
  const b=$('.offline')
  if(!b) return
  b.innerHTML=offlineReady?icon('wifi')+'Offline klaar':icon('info')+'Offline spelen'
  b.setAttribute('aria-label','Uitleg over offline spelen en installeren')
  b.classList.toggle('ready',offlineReady)
}
function showTimes(f,fromSeats=false) {
  modal(f.name,`<div class="movie-detail">${img(f.id)}<div><b>Zaal ${f.hall}</b><p>${f.duration} minuten</p><p>${currency(price)} per kaartje</p></div></div>
    <h3>Kies een tijd</h3><div class="times">${timeButtons(f,fromSeats?'changeTime':'slot')}</div>
    ${fromSeats && basket.seats.length?'<p>Bij een andere tijd kies je opnieuw je stoelen.</p>':''}`)
}
function summaryDetails(o,editing=false) {
  const f=movie(o)
  return f?`<div class="mini-film">${img(f.id)}<div><strong>${f.name}</strong>
    <span>Zaal ${f.hall} · ${o.time} uur</span></div>${editing?btn('times',icon('edit'),'plain edit',label('Tijd wijzigen')):''}</div>`:''
}
function cartRows(o) {
  return `${o.seats.length?`<div class="line"><span>${o.seats.length} × Kaartje</span><strong>${currency(o.seats.length*price)}</strong></div>
      <div class="seat-names">${o.seats.length===1?'Stoel':'Stoelen'} ${o.seats.join(', ')}</div>`:''}
    ${items(o).map(f=>`<div class="line"><span>${o.cart[f.id]} × ${f.name}</span><strong>${currency(o.cart[f.id]*f.price)}</strong></div>`).join('')}`
}
function summary() {
  const choosing=page==='seats',checkout=page==='pay', total=sum(basket), content=cartRows(basket).trim()
  return `<div class="summary-head">${icon('ticket')} ${placeOf(basket).counter}</div>
    ${summaryDetails(basket,choosing)}
    <div class="lines" aria-live="polite">${content||`<div class="cart-hint">${choosing?'Tik op een vrije stoel.':isMovieOrder(basket)?'Kies iets lekkers.':`<div class="starter">${banner(venue,'round-host')}<p>${shop().starter}</p></div>`}</div>`}</div>
    <div class="bill"><div class="total"><span>Totaal</span><b>${currency(total)}</b></div>
    ${checkout?'':choosing?
      btn('toSnacks','Naar de snacks'+icon('arrow'),'primary wide',basket.seats.length?'':'disabled')+
      btn('toPay',items(basket).length?'Direct afrekenen':'Zonder snacks','plain wide skip',basket.seats.length?'':'disabled'):
      btn('toPay','Naar de kassa'+icon('arrow'),'primary wide',total?'':'disabled')}</div>`
}
function chairContent(s,chosen,full) {
  return `<span class="code">${full?icon('close'):chosen?icon('check'):s}</span>`
}
function bankDialog() {
  const name=banks[1].name
  modal('Welke bank staat rechts?',`<p>De naam verandert op de zaalplattegrond. Je stoelen en reserveringen blijven hetzelfde.</p>
    <div class="actions bank-actions">
    ${['Grijze bank','Witte bank'].map((l,i)=>btn('setBank',`<i></i>${l}`,name===l?'primary':'glass',
      `data-color="${i?'wit':'grijs'}" aria-pressed="${name===l}"`)).join('')}
    </div>`)
}
function drawSeats() {
  const taken=busySeats(orders,basket.film,basket.time)
  return banks.map(bank=>`<div class="bank bank-${bank.id} ${bank.name==='Witte bank'?'white-bank':''}" role="group" aria-label="${bank.name}">
    <strong>${bank.name}</strong>
    <div>${bank.seats.map(s=>{
      const chosen=basket.seats.includes(s), full=taken.has(s)
      return btn('seat',`<span class="chair">${chairContent(s,chosen,full)}</span>`,
        `seat ${chosen?'chosen':''}`,`data-seat="${s}" aria-pressed="${chosen}" ${label('Stoel '+s+' · '+bank.name+(full?', bezet':''))} ${full?'disabled':''}`)
    }).join('')}</div>
  </div>`).join('')
}
function seatsScreen() {
  return `<section class="workspace">
    ${pagebar('Kies je stoelen','Films',btn('bank',icon('edit')+'<span>Naam bank</span>','glass back bank-edit',label('Naam van de bank rechts wijzigen')))}
    <div class="split">
      <div class="theatre">
        <div class="living-room">
          <div class="tv"><span>TV</span></div>
          <div class="rug" aria-hidden="true">
            <div class="table"><i></i><span></span></div>
          </div>
          <div class="seats">${drawSeats()}</div>
        </div>
        <div class="legend"><span><i></i>Vrij</span><span class="chosen"><i>${icon('check')}</i>Gekozen</span><span class="taken"><i>${icon('close')}</i>Bezet</span></div>
      </div>
      <aside class="summary">${summary()}</aside>
    </div></section>`
}
function snacksScreen() {
  const p=placeOf(basket), bios=isMovieOrder(basket)
  return `<section class="workspace">
    ${pagebar(bios?'Eten en drinken':p.question,bios?(basket.film?'Stoelen':'Films'):'Speelstad')}
    <div class="split">
    <div class="menu">${p.goods.map(f=>{
      const n=basket.cart[f.id]||0
      return `<div class="snack ${n?'ordered':''}" id="item-${f.id}">
        ${btn('plus',`${picture(p,f)}<span class="snack-label"><b>${f.name}</b> <span>${currency(f.price)}</span></span>`,'food-button',`data-food="${f.id}" ${label(f.name+' toevoegen voor '+currency(f.price))}`)}
        <div class="amount">
          ${btn('minus',icon('minus'),'stepper',`data-food="${f.id}" ${label('Minder '+f.name)} ${n?'':'disabled'}`)}
          <output aria-label="Aantal ${f.name}">${n}</output>
          ${btn('plus',icon('plus'),'stepper add',`data-food="${f.id}" ${label('Meer '+f.name)} ${n===99?'disabled':''}`)}
        </div></div>`
    }).join('')}</div>
    <aside class="summary">${summary()}</aside>
    </div></section>`
}
function nameControl() {
  const optional=!basket.film, who=placeOf(basket).customer, hint=isMovieOrder(basket)?'een achternaam':'een naam'
  return `<label for="name">${who}${optional?' <small>(mag leeg blijven)</small>':''}</label>
    <div class="namer">
    <div class="input-group">${icon('person')}
    <input id="name" type="text" name="speelnaam" placeholder="Vul ${hint} in" value="${esc(basket.name)}" maxlength="40" autocapitalize="words" autocomplete="off" spellcheck="false" enterkeyhint="done" ${optional?'':'required'}></div>
    ${btn('random',icon('dice')+'<span>Verzin er een</span>','glass random',label('Verzin '+hint))}</div>
    <div class="hint" id="name-hint" aria-live="polite">Je mag ook een naam verzinnen.</div>`
}
function methods(o) {
  return `<h2>Hoe wil je betalen?</h2>
  <div class="methods">
    ${btn('pin',`<span class="plastic">${icon('tap')}</span>Pinnen`,'method')}
    ${btn('cash',`<span class="paper"><i>€</i></span>Contant`,'method')}
    ${o.id||!o.film?'':btn('reserve',`<span class="later">${icon('clock')}</span>Later betalen`,'method')}
  </div>
  <div class="hint play-note">${icon('spark')} Je speelt met nepgeld.</div>`
}
function payScreen() {
  return `<section class="workspace">
    ${pagebar('De kassa',isMovieOrder(basket)?'Snacks':'Terug')}
    <div class="split"><div class="checkout panel">
      <div class="customer">${nameControl()}</div><div class="payment-methods">${methods(basket)}</div>
    </div><aside class="summary">${summary()}</aside></div>
    </section>`
}
const filmIdeas={
  draak:'Laat de draak opstijgen vanaf de bank. Wie doet het geluid van de vleugels?',
  poes:'De kat zweeft door de ruimte. Loop op je tenen alsof je net op de maan bent geland.',
  zee:'De banken zijn twee eilanden. Zwem met je armen als een vis door de koraalzee.'
}
function ticketScreen(o,justBooked=false) {
  if(!o) return ordersScreen()
  const f=movie(o), paid=!!o.method, p=placeOf(o), bios=isMovieOrder(o)
  const head=justBooked?(o.admitted?p.stamp+'!':f?'Gereserveerd!':'Bedankt!'):(f?'Je kaartje':'Je bon')
  const bought=items(o), idea=f?filmIdeas[f.id]:bought[(o.id-1)%bought.length]?.play
  const exit=justBooked&&!paidExisting?btn('next','Volgende klant'+icon('arrow'),'primary'):btn('orders','Naar overzicht'+icon('arrow'),'primary')
  const stamp=paid && !o.admitted && (f||!bios)
  return `<section class="workspace ticket-screen">
    ${justBooked?heading(head):pagebar(head,'Overzicht')}
    <div class="ticket-wrap">
      <article class="ticket">
        <div class="stub">${bios?img(f?f.id:'pop'):banner(p.id,'shop-host')}<div class="brand-name">Suze &amp; Lilou<br>${p.name}</div></div>
        <div class="receipt">
          <div class="receipt-type"><span>${icon(f?'ticket':'list')} ${f?'Bioscoopkaartje':p.label}</span><b>${number(o)}</b></div>
          <h2>${f?f.name:bios?'Eten en drinken':p.name}</h2>
          ${o.name?`<div class="guest">${icon('person')}<bdi>${esc(o.name)}</bdi></div>`:''}
          ${f?`<div class="show"><div>Zaal<b>${f.hall}</b></div><div>Tijd<b>${o.time}</b></div><div>${oldLayout(o)?'Oude opstelling':o.seats.length===1?'Stoel':'Stoelen'}<b>${o.seats.join(', ')}</b></div></div>`:''}
          ${bought.length?`<p class="goodies">${bought.map(v=>o.cart[v.id]+'× '+v.name).join(' · ')}</p>`:''}
          <div class="ticket-total">
            <b>${currency(o.total)}</b>
            ${o.admitted?pill(icon('stamp')+p.stamp,'green'):''}
            ${paid?pill(icon('check')+'Betaald · '+(o.method==='pin'?'Pin':'Contant'),'green'):pill(icon('clock')+'Nog betalen','orange')}
          </div>
          ${change>0 && justBooked?`<div class="return-cash">Geef ${currency(change)} terug</div>`:''}
        </div>
        <div class="tear"><i></i><span>${number(o)}</span></div>
      </article>
      <div class="mini-idea">${icon('spark')}<span>${idea}</span></div>
      <div class="ticket-actions">
        ${justBooked?
          (stamp?btn('admit',icon('stamp')+p.action,'glass'):!paidExisting?btn('orders',icon('ticket')+'Overzicht','glass'):'')+exit:
          btn('cancel',icon('trash')+(f?'Annuleren':'Bon wissen'),'glass')+
          (!paid?btn('payLater','Afrekenen'+icon('arrow'),'primary'):
            stamp?btn('admit',icon('stamp')+p.action,'primary'):exit)}
      </div>
    </div>
  </section>`
}
const normalize = str => str.toLocaleLowerCase('nl').normalize('NFD').replace(/\p{M}/gu,'')
function orderList() {
  const match=sales().filter(o=>{
    if(filter==='open' && o.method) return false
    if(filter==='tickets' && !o.film) return false
    if(filter==='snacks' && (o.film||!isMovieOrder(o))) return false
    if(filter==='new' && o.admitted) return false
    if(filter==='done' && !o.admitted) return false
    return normalize([o.name,number(o),placeOf(o).name,movie(o)?.name,placeOf(o).label,
      o.time,o.seats.join(' '),...items(o).map(n=>n.name)].join(' ')).includes(normalize(query.trim()))
  })
  return match.map(o=>{
    const f=movie(o), p=placeOf(o)
    return btn('openTicket',`${isMovieOrder(o)?img(o.film||'popcorn'):banner(p.id,'shop-host')}
      <span class="order-detail"><strong><bdi>${esc(o.name|| (f?'Bioscoopkaartje':p.label))}</bdi> <small>${number(o)}</small></strong>
      <span>${f?f.name+' · '+o.time+' · '+(oldLayout(o)?'Oude opstelling · ':'')+o.seats.join(', '):
        (!venue?p.name+' · ':'')+items(o).map(n=>o.cart[n.id]+'× '+n.name).join(', ')}</span></span>
      <span class="order-state">${o.admitted?pill(p.stamp,'green'):o.method?pill('Betaald','green'):pill('Nog betalen','orange')}</span>
      <b>${currency(o.total)}</b>${icon('right')}`,'order',`data-id="${o.id}"`)
  }).join('') || `<div class="none">${img('spullen/loep')}<h2>Niets gevonden</h2><p>Probeer een andere naam of kies Alles.</p></div>`
}
function ordersScreen() {
  const bios=venue===cinema, data=sales()
  const filters=bios?[['tickets','Kaartjes'],['open','Nog betalen'],['snacks','Snackbonnen']]:
    venue?[['new','Nieuw'],['done',shop().stamp]]:[['tickets','Kaartjes'],['open','Nog betalen']]
  const search=bios?'Zoek naam of film':venue?'Zoek naam of artikel':'Zoek naam of speelplek'
  const count=bios?data.reduce((n,o)=>n+o.seats.length,0):data.length
  const unit=bios?(count===1?'kaartje':'kaartjes'):(count===1?'bon':'bonnen')
  return `<section class="workspace order-screen">
    ${pagebar(bios?'Reserveringen':venue?'Bonnen':'Alle bonnen')}
    ${!data.length?
      `<div class="none">${img(bios?'pop':'spullen/boek')}<h2>${bios?'Nog geen reserveringen':'Nog geen bonnen'}</h2><p>${bios?'Je kaartjes en snackbonnen komen hier.':'Na het afrekenen vind je hier je bonnen.'}</p>${btn('back','Terug'+icon('arrow'),'primary')}</div>`:
      `<div class="library">
        <div class="tools">
          <div class="input-group">${icon('search')}<input type="search" id="query" placeholder="${search}" value="${esc(query)}" aria-label="${search}" autocomplete="off" spellcheck="false"></div>
          <div class="filters">${[['all','Alles'],...filters].map(([key,lbl])=>
            btn('filter',lbl,'filter',`data-filter="${key}" aria-pressed="${filter===key}"`)).join('')}</div>
        </div>
        <div id="results">${orderList()}</div>
        <div class="orders-footer"><span>${icon('ticket')} ${count} ${unit} <i></i> Ontvangen <b>${currency(data.reduce((n,o)=>n+(o.method?o.total:0),0))}</b></span>
          <div class="reset-buttons">
          ${(!venue||bios)&&reservations().length?btn('clearReservations',icon('trash')+'Alle reserveringen wissen','glass clear-seats'):''}
          ${btn('reset',icon('reset')+'Nieuwe speeldag','glass')}</div></div>
      </div>`}
    </section>`
}
function render() {
  updateHeader()
  const views={town:townScreen,notes:bookView.view,home:homeScreen,seats:seatsScreen,snacks:snacksScreen,pay:payScreen,orders:ordersScreen,
    success:()=>ticketScreen(find(activeId),true),ticket:()=>ticketScreen(find(activeId))}
  document.body.dataset.view=page
  document.body.dataset.place=page==='notes'?'notes':venue||'town'
  document.body.style.setProperty('--accent',shop()?.color||'#ffda50')
  document.body.classList.remove('typing')
  main.innerHTML=views[page]()
  if(page==='notes') bookView.loaded()
  status()
  keep()
}
function go(next) {
  if(page==='notes' && !bookView.canLeave()) {
    notice('Je laatste tekst is nog niet bewaard. Probeer opnieuw op te slaan.',4000)
    return
  }
  if(['success','ticket'].includes(next) && !find(activeId)) next='orders'
  if(['seats','snacks','pay'].includes(next) && basket.film) {
    const taken=busySeats(orders,basket.film,basket.time)
    if(basket.seats.some(s=>taken.has(s))) {
      basket.seats=basket.seats.filter(s=>!taken.has(s))
      next='seats'
      setTimeout(()=>notice('Een plek is net bezet. Kies je stoelen nog even.',4000),0)
    }
  }
  if(dialog.open) dialog.close()
  $('#celebrate').replaceChildren()
  $('#toast').classList.remove('visible')
  payment=null
  page=next
  if(page!=='town' && !history.state?.inside) history.pushState({inside:true},'')
  render()
  window.scrollTo(0,0)
  $('h1')?.focus({preventScroll:true})
}
function start(id='') {
  if(page==='notes'&&!bookView.canLeave()) return
  venue=id
  basket=fresh(id||cinema)
  activeId=null; previous=homeOf(id); change=null; paidExisting=false
  go(homeOf(id))
}
function goBack() {
  if(page==='town') return
  if(page==='notes') go(beforeNotes)
  else if(page==='ticket') go('orders')
  else if(page==='orders') go(previous)
  else if(page==='pay') go('snacks')
  else if(page==='snacks' && basket.film) go('seats')
  else if(page==='success') paidExisting?go('orders'):start(venue)
  else if(page==='seats'||(page==='snacks'&&venue===cinema)) leave(cinema)
  else leave('')
}
function leave(id='') {
  if(sum(basket)) {
    modal('Bestelling stoppen?',`<p>Je maakt de bestelling waar je aan werkt leeg. Je bewaarde bonnen en notities blijven staan.</p>
      <div class="actions">${btn('close','Doorgaan')+btn('enter','Ja, stoppen','primary','data-place="'+id+'"')}</div>`)
  } else start(id)
}
function modal(title,html,cls='') {
  dialog.className=cls
  dialog.innerHTML=`<div class="modal-inner">
    ${btn('close',icon('close'),'glass round dismiss',label('Sluiten'))}
    <h2 id="modal-title">${title}</h2>${html}</div>`
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
}
function offlineInfo() {
  modal('Spelen op je tablet',`<p>${offlineReady?'De app staat op dit apparaat. Je kunt nu ook zonder internet spelen.':'Open de app met internet en laat hem even laden. Zodra er ‘Offline klaar’ staat kun je zonder internet spelen.'}</p>
  <p>Open in Chrome het menu ⋮ en kies <b>Toevoegen aan startscherm</b> of <b>App installeren</b>.</p>
  <p>Alle bonnen en notities blijven alleen in deze browser op deze tablet. Als je de sitegegevens wist, verdwijnen ze. Gebruik voor het spel verzonnen namen.</p>
  <div class="actions">${promptInstall?btn('install',icon('save')+'Installeren','primary'):btn('close','Oké','primary')}</div>`)
}
function validateName() {
  const el=$('#name')
  if(!el) return false
  basket.name=el.value.trim()
  if(basket.film && !basket.name) {
    $('#name-hint').textContent='Vul eerst een achternaam in of tik op de dobbelsteen.'
    $('#name-hint').classList.add('error')
    el.setAttribute('aria-invalid','true')
    el.focus()
    return false
  }
  return true
}
function pay(method) {
  const existing=page==='ticket'
  if(!existing&&!validateName()) return
  const o=existing?find(activeId):basket
  payment={method,received:0,coins:[],total:existing?o.total:sum(o),id:existing?activeId:null}
  const amount=currency(payment.total)
  if(method==='pin') {
    modal('Betalen met pin',`<p>Tik op de speelpas om te betalen.</p>
      <div class="terminal"><small>Te betalen</small><strong>${amount}</strong>${icon('tap')}</div>
      ${btn('paid',`<span><b>Suze &amp; Lilou</b><br>Speelpas</span>${icon('tap')}<i></i><strong>Tik om te pinnen</strong>`,'bank-card',label('Pin '+amount+' met de speelpas'))}
      <p class="pretend">Alleen voor de lol · Geen echt geld</p>`,'pin-modal')
  } else if(method==='cash') {
    modal('Contant betalen',`<p>Tik op het geld dat je krijgt.</p>
      <div class="register" aria-live="polite"></div>
      <div class="money">${[1,2,5,10,20,50].map(n=>btn('money','€'+n,`money-${n}`,`data-value="${n}" ${label(currency(n)+' erbij')}`)).join('')}</div>
      <div class="actions small-actions">${btn('undoMoney',icon('back')+'Eén terug','plain')+btn('exact','Gepast betalen','plain')}</div>
      ${btn('paid','Afrekenen'+icon('check'),'primary wide','disabled')}`,'cash-modal')
    updateCash()
  } else {
    modal('Alleen reserveren?',`<p>De stoelen voor <b>${esc(o.name)}</b> blijven bezet. Je ontvangt later nog <b>${amount}</b> via Reserveringen.</p>
      <div class="actions">${btn('close','Terug')+btn('paid',icon('ticket')+'Reserveren','primary')}</div>`)
  }
}
function updateCash() {
  const {received,total}=payment, toPay=total-received
  $('.register').innerHTML=`<div>Prijs<b>${currency(total)}</b></div><div>Gekregen<b>${currency(received)}</b></div>
    <div class="${toPay<=0?'enough':''}">${toPay<=0?'Teruggeven':'Nog nodig'}<b>${currency(Math.abs(toPay))}</b></div>`
  $('[data-do=paid]').disabled=toPay>0
  $('[data-do=undoMoney]').disabled=!payment.coins.length
}
async function commit(run,after) {
  if(saving) return
  saving=true
  try {
    const value=await run()
    orders=await readAll()
    channel?.postMessage('orders')
    after(value)
  } catch(e) {
    dialog.close()
    if(e.name==='ConstraintError') {
      orders=await readAll()
      const taken=busySeats(orders,basket.film,basket.time)
      basket.seats=basket.seats.filter(s=>!taken.has(s))
      go('seats'); notice('Een stoel is net bezet. Kies een andere stoel.',4000)
    } else if(['changed','gone'].includes(e.message)) {
      orders=await readAll()
      go('orders'); notice('De bestelling is in een ander venster gewijzigd.')
    } else {
      console.error(e)
      modal('Opslaan lukt niet',`<p>Controleer of er genoeg ruimte is op de tablet. Je kunt het daarna opnieuw proberen.</p>${btn('close','Terug','primary')}`)
    }
  } finally { saving=false }
}
async function finish() {
  const p=payment
  if(!p||saving||(p.method==='cash' && p.received<p.total)) return
  await commit(()=>p.id?update(p.id,p.method):book(basket,p.method),o=>{
    change=p.method==='cash'?p.received-p.total:0
    activeId=o.id; paidExisting=!!p.id
    if(!paidExisting) { basket=fresh(venue); previous=homeOf(venue) }
    go('success'); effect('done'); confetti()
  })
}
function clearReservationsDialog() {
  const all=reservations()
  if(!all.length) return
  clearing=all.map(o=>o.id)
  const n=all.length
  modal('Alle reserveringen wissen?',`<p>Je wist <b>${n===1?'1 reservering':n+' reserveringen'}</b>. Dit geldt voor alle films en tijden, inclusief betaalde kaartjes en bijbehorende snacks. Alle stoelen komen vrij.</p>
    <p>Losse snackbonnen, andere winkels en notities blijven bewaard.</p>
    <p><b>Dit kun je niet terugdraaien.</b></p>
    <div class="actions">${btn('close','Bewaren')+btn('confirmReservations',icon('trash')+'Ja, wissen','danger')}</div>`)
}
function drawReset() {
  const choice=$('#which-show')?.value||'all'
  clearing=sales().filter(o=>choice==='all'||o.film+'@'+o.time===choice).map(o=>o.id)
  $('#clear-message').textContent=choice!=='all'?
    'Je wist alle kaartjes met hun aankopen voor deze voorstelling. Deze stoelen komen vrij.':
    !venue?'Je wist alle reserveringen en bonnen van alle negen speelplekken. Je notities blijven bewaard.':
    venue===cinema?'Je wist alle kaartjes én losse snackbonnen van de bioscoop. De andere winkels en je notities blijven bewaard.':
    'Je wist alle bonnen van '+shop().name+'. De andere speelplekken en je notities blijven bewaard.'
  $('#sure').checked=false
  $('[data-do=clear]').disabled=true
}
function resetDialog() {
  const slots=films.flatMap(f=>f.times.filter(t=>orders.some(o=>o.film===f.id&&o.time===t)).map(t=>`<option value="${f.id}@${t}">${f.name} · ${t}</option>`))
  modal('Nieuwe speeldag',`${venue===cinema?`<label for="which-show">Wat wil je leegmaken?</label>
    <select id="which-show"><option value="all">De hele bioscoop</option>${slots.join('')}</select>`:''}
    <p id="clear-message"></p>
    <label class="sure"><input type="checkbox" id="sure"> Ja, dit mag weg</label>
    <div class="actions">${btn('close','Terug')+btn('clear',icon('trash')+'Wissen','danger','disabled')}</div>`)
  drawReset()
}
function refreshSummary() { $('.summary').innerHTML=summary(); keep() }
function selectSeat(button,s) {
  const idx=basket.seats.indexOf(s), add=idx===-1
  if(add) { basket.seats.push(s); basket.seats.sort() }
  else basket.seats.splice(idx,1)
  button.classList.toggle('chosen',add)
  button.setAttribute('aria-pressed',String(add))
  button.firstElementChild.innerHTML=chairContent(s,add,false)
  effect(add?'plus':'minus')
  refreshSummary()
}
function adjust(id,step) {
  const count=(basket.cart[id]||0)+step
  if(count>99||count<0) return
  basket.cart[id]=count
  const node=$('#item-'+id)
  node.querySelector('output').value=count
  node.querySelector('.stepper').disabled=!count
  node.querySelector('.add').disabled=count>=99
  node.classList.toggle('ordered',count>0)
  effect(step===1?'plus':'minus')
  refreshSummary()
}
function nameChanged() {
  basket.name=$('#name').value
  $('#name').removeAttribute('aria-invalid')
  $('#name-hint').classList.remove('error')
  $('#name-hint').textContent='Je mag ook een naam verzinnen.'
  keep()
}
function showOrders() {
  if(!['orders','ticket','success'].includes(page)) previous=page
  query=''; filter='all'
  go('orders')
}
document.addEventListener('click',async event=>{
  const b=event.target.closest('button[data-do]')
  if (!b||b.disabled||saving||(!ready && b.dataset.do!=='retry')) return
  const {do:act,film,time,food:id,seat}=b.dataset
  if(!['seat','plus','minus','money','sound','paid','admit'].includes(act)) effect()
  switch(act) {
    case 'retry': location.reload(); break
    case 'info': offlineInfo(); break
    case 'install': dialog.close(); await promptInstall?.prompt(); promptInstall=null; break
    case 'sound': toggleSound(); updateHeader(); effect('plus'); notice(sound?'Geluid aan':'Geluid uit',1300); break
    case 'fullscreen':
      try {
        if(document.fullscreenElement) await document.exitFullscreen()
        else { await document.documentElement.requestFullscreen(); try{await screen.orientation.lock('landscape')}catch{} }
      } catch {notice('Open de app vanaf je startscherm voor volledig beeld.')}
      break
    case 'close': dialog.close(); payment=null; break
    case 'town': leave(); break
    case 'enter': start(b.dataset.place); break
    case 'next': start(venue); break
    case 'notes': beforeNotes=page; go('notes'); break
    case 'idea': playCard(dialog.open); break
    case 'print': printInfo(); break
    case 'back': goBack(); break
    case 'movie': showTimes(films.find(f=>f.id===film)); break
    case 'times': showTimes(movie(basket),true); break
    case 'slot':
      basket={...fresh(),film,time}; go('seats'); break
    case 'changeTime':
      if(basket.time!==time) basket.seats=[]
      basket.time=time; go('seats'); break
    case 'bank': bankDialog(); break
    case 'setBank':
      try {
        localStorage.setItem(bankKey,b.dataset.color)
        dialog.close()
        $('.seats').innerHTML=drawSeats()
      } catch {dialog.close();notice('De nieuwe naam kon niet worden bewaard.')}
      break
    case 'seat': selectSeat(b,seat); break
    case 'snackOnly': basket=fresh(); go('snacks'); break
    case 'toSnacks': go('snacks'); break
    case 'plus': case 'minus': adjust(id,act==='plus'?1:-1); break
    case 'toPay': go('pay'); break
    case 'random': {
      $('#name').value=choice((isMovieOrder(basket)?names:playNames).filter(n=>n!==basket.name))
      nameChanged(); break
    }
    case 'pin': case 'cash': pay(act); break
    case 'reserve': pay(''); break
    case 'money':
      if(payment.received>payment.total+100) break
      payment.coins.push(Number(b.dataset.value))
      payment.received+=Number(b.dataset.value)
      effect('cash'); updateCash(); break
    case 'exact':
      payment.coins.push(payment.total-payment.received); payment.received=payment.total
      updateCash(); break
    case 'undoMoney': payment.received-=payment.coins.pop()||0; updateCash(); break
    case 'paid': await finish(); break
    case 'orders': if(page==='orders') goBack(); else showOrders(); break
    case 'filter':
      filter=b.dataset.filter
      document.querySelectorAll('.filter').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
      $('#results').innerHTML=orderList()
      break
    case 'openTicket': activeId=Number(b.dataset.id); go('ticket'); break
    case 'admit': await commit(()=>update(activeId,'admit'),o=>{
      render(); effect('stamp'); confetti(); notice(placeOf(o).cheer)
    }); break
    case 'payLater': modal('Nog te betalen · '+currency(find(activeId).total),methods(find(activeId)),'later-modal'); break
    case 'cancel': {
      const o=find(activeId)
      modal(o.film?'Kaartje annuleren?':'Bon wissen?',`<p>${o.film?'De stoelen '+o.seats.join(', ')+' komen weer vrij.':'Deze bon verdwijnt uit de kassa.'} ${o.method?currency(o.total)+' gaat uit de kassa.':''}</p>
        <div class="actions">${btn('close','Bewaren')+btn('remove',icon('trash')+(o.film?'Ja, annuleren':'Ja, wissen'),'danger')}</div>`)
      break
    }
    case 'remove': await commit(()=>update(activeId,'remove'),()=>{showOrders();notice('Bestelling verwijderd.')}); break
    case 'clearReservations': clearReservationsDialog(); break
    case 'confirmReservations':
      await commit(()=>clearOrders(clearing),()=>{showOrders();notice('De bioscoopreserveringen zijn gewist.')})
      break
    case 'reset': resetDialog(); break
    case 'clear':
      if($('#sure').checked) await commit(()=>clearOrders(clearing),()=>{showOrders();notice('Klaar voor een nieuwe speeldag!')})
      break
    default: if(page==='notes') bookView.action(act,b)
  }
})
document.addEventListener('input',e=>{
  if(e.target.id==='name') nameChanged()
  if(e.target.id==='query') {query=e.target.value; $('#results').innerHTML=orderList()}
})
document.addEventListener('change',e=>{
  if(e.target.id==='which-show') drawReset()
  if(e.target.id==='sure') $('[data-do=clear]').disabled=!e.target.checked
})
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('input')) {e.preventDefault(); if(e.target.id==='note-title') $('#note-text').focus(); else e.target.blur()}
})
dialog.addEventListener('click',e=>{if(e.target===dialog && !saving) dialog.close()})
dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()})
document.addEventListener('fullscreenchange',updateHeader)
window.addEventListener('popstate',()=>{
  if(!ready||saving||page==='town') return
  if(dialog.open) dialog.close()
  else goBack()
  if(page!=='town' && !history.state?.inside) history.pushState({inside:true},'')
})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
async function refreshOrders() {
  if(!ready||saving) return
  orders=await readAll()
  if(['success','ticket'].includes(page)&&!find(activeId)) {showOrders();return}
  if(['home','orders','ticket','success'].includes(page) && !dialog.open && !$('#query:focus')) render()
  if(page==='orders' && $('#results') && $('#query:focus')) $('#results').innerHTML=orderList()
  if(['seats','snacks','pay'].includes(page)&&basket.film) {
    const taken=busySeats(orders,basket.film,basket.time)
    if(basket.seats.some(s=>taken.has(s))) {
      basket.seats=basket.seats.filter(s=>!taken.has(s))
      go('seats'); notice('Een stoel is net bezet. Kies een andere stoel.',4000)
    } else if(page==='seats') $('.seats').innerHTML=drawSeats()
  }
}
window.addEventListener('storage',e=>{
  if(e.key===bankKey && page==='seats') $('.seats').innerHTML=drawSeats()
})
channel?.addEventListener('message',refreshOrders)
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refreshOrders()})
async function init() {
  updateHeader()
  if('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      .then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;status()})
      .catch(()=>notice('Voor offline spelen is eerst internet nodig.'))
  }
  try {
    await openDB()
    orders=await readAll()
  } catch {
    main.innerHTML=`<section class="none">${img('pop')}<h2>De kassa kan niets opslaan.</h2><p>Open de app in een gewoon Chrome-venster en sta opslag toe.</p>${btn('retry','Probeer opnieuw','primary')}</section>`
    return
  }
  ready=true
  restore()
  go(page)
  if(migrated) notice('De banken zijn nieuw. Kies je stoelen nog een keer.',5000)
}
init()
