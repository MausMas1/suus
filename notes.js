import {btn,esc,icon,img,label} from './ui.js'

const authors=['Suze','Lilou','Samen']
let author='Samen'
try {
  const who=localStorage.getItem('suus-boek')
  if(authors.includes(who)) author=who
} catch {}
const prefix=()=>'suus-notitie-'+author+'-'
const colors=['Botergeel','Roze','Mint','Hemelsblauw','Lila']
const stickers=[['boek','Boekje'],['aardbei','IJsje'],['pleister','Hartje'],['frietjes','Frietjes'],
  ['bad','Eendje'],['dino','Dino'],['maan','Raket'],['strik','Strik'],['brief','Brief']]
const tips=[
  'Er lag een briefje in de popcorn. Er stond…',
  'Mijn ijsje kan praten. Het zegt…',
  'Vandaag op het menu van mijn friettent…',
  'Lieve knuffel, ik wil je iets vertellen…',
  'Toen ik de geheime deur opende, zag ik…',
  'Op het boodschappenlijstje van de reus staat…',
  'De trein vertrok vanaf mijn bed naar…',
  'Mijn gekste kapsel heet…',
  'Het wachtwoord van onze geheime club is…'
]
const dateFormat = new Intl.DateTimeFormat('nl-NL',{day:'numeric', month:'short',hour:'2-digit',minute:'2-digit'})
const nameOf = note => note.title.trim() || note.text.trim().split('\n',1)[0].slice(0,55) || 'Zonder titel'
const blank = () => ({id:crypto.randomUUID(),title:'',text:'',color:0,sticker:'boek',updated:0})
const $ = selector => document.querySelector(selector)

function read() {
  const list=[]
  for(let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i)
    if(!key?.startsWith(prefix())) continue
    try {
      const n=JSON.parse(localStorage.getItem(key))
      if(key===prefix()+n.id && /^[a-f0-9-]+$/.test(n.id) && typeof n.text==='string' && typeof n.title==='string' &&
        Number.isSafeInteger(n.updated) && Number.isInteger(n.color) && colors[n.color] && stickers.some(([s])=>n.sticker===s)) list.push(n)
    } catch { /* Een onleesbare pagina hoeft de rest van het boek niet te blokkeren. */ }
  }
  return list.sort((a,b)=>b.updated-a.updated)
}

// Iedere bladzijde heeft een eigen sleutel. De kassa en de wisacties gebruiken alleen IndexedDB.
export function notebook({back,notice,modal}) {
  let current, saved, list=[], dirty=false, prompt=-1
  const editing = () => !!$('#note-text')
  function choose(n) {
    current=n||blank()
    saved=n ? JSON.stringify(n) : null
    prompt=-1
    dirty=false
  }
  function rows() {
    return list.map(n=>btn('selectNote',`${img('spullen/'+n.sticker)}
      <span><bdi>${esc(nameOf(n))}</bdi><small>${dateFormat.format(n.updated)}</small></span>`,'note-row',
      `data-note="${n.id}" data-tint="${n.color}" aria-pressed="${n.id===current.id}"`)).join('') ||
      '<div class="blank-book">'+img('spullen/brief')+'<p>Hier komen je briefjes en verhalen.</p></div>'
  }
  function tools() {
    return `<div class="tints" role="group" aria-label="Papierkleur">
      ${colors.map((l,i)=>btn('tint','<i></i>','tint',`data-tint="${i}" ${label(l+' papier')} aria-pressed="${current.color===i}"`)).join('')}</div>
      ${btn('noteIdea',icon('dice')+'<span>Schrijfidee</span>','note-idea',label('Bedenk een schrijfidee'))}
      ${btn('delNote',icon('trash'),'del-note',label('Notitie verwijderen')+(!saved?' disabled':''))}`
  }
  function sheet() {
    return `<section class="sheet" data-tint="${current.color}">
      <div class="note-top">
        ${btn('stickers',img('spullen/'+current.sticker),'cover-sticker',label('Kies een sticker'))}
        <input id="note-title" aria-label="Titel van je notitie" placeholder="Titel van je blad" value="${esc(current.title)}"
          maxlength="80" autocomplete="off" spellcheck="false" enterkeyhint="next">
      </div>
      <div class="note-tools">${tools()}</div>
      <button id="inspiration" data-do="useIdea" hidden></button>
      <textarea id="note-text" aria-label="Schrijf hier je notitie" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="Lieve …&#10;&#10;Typ hier je verhaal, brief of lijstje."></textarea>
      <div class="note-foot"><span id="save-status" role="status"></span>
        ${btn('retryNote','Opnieuw opslaan','plain','hidden')}
        ${btn('stopTyping',icon('check')+'Klaar','done-typing')}
      </div>
    </section>`
  }
  function status() {
    const status=$('#save-status')
    status.innerHTML=dirty ? 'Opslaan lukt niet. Laat dit blad open en controleer de vrije ruimte.' :
      icon(saved?'check':'edit')+(saved?'Bewaard op deze tablet':'Je tekst wordt hier vanzelf bewaard')
    status.classList.toggle('failed',dirty)
    $('[data-do=retryNote]').hidden=!dirty
    $('.del-note').disabled=!saved||dirty
  }
  function redraw(focus=false) {
    $('.notelist').innerHTML=rows()
    $('.sheet').outerHTML=sheet()
    $('#note-text').value=current.text
    status()
    if(focus) $('#note-title').focus()
  }
  function save() {
    try {
      // Twee vensters kunnen tegelijk dezelfde pagina open hebben. Bewaar bij een conflict beide teksten.
      if(localStorage.getItem(prefix()+current.id)!==saved) {
        current.id=crypto.randomUUID()
        saved=null
        list=read()
        notice('Dit blad was ergens anders veranderd. Je schrijft nu op een nieuw blad.',4200)
      }
      if(saved||current.title||current.text) {
        current.updated=Date.now()
        const data=JSON.stringify(current)
        localStorage.setItem(prefix()+current.id,data)
        saved=data
        list=[{...current},...list.filter(n=>n.id!==current.id)]
        $('.notelist').innerHTML=rows()
        $('.notelist').scrollTop=0
      }
      dirty=false
    } catch { dirty=true }
    status()
    return !dirty
  }
  function tabs(){
    return authors.map(name=>btn('author',name,'author',
      `data-author="${name}" aria-pressed="${author===name}"`)).join('')
  }
  function view() {
    try {
      list=read()
      choose(list.find(n=>n.id===current?.id)||list[0])
    } catch {
      return `<section class="workspace">${back()}<div class="none"><h2>Het boek kan niets bewaren.</h2><p>Sta lokale opslag toe in je browser.</p></div></section>`
    }
    return `<section class="workspace notebook">
      <div class="pagebar">${back()}<h1 class="sr-only" tabindex="-1">Mijn notitieboek</h1>
        <div class="authors" role="group" aria-label="Kies een notitieboek">${tabs()}</div></div>
      <div class="desk">
        <aside class="book-index">${btn('newNote',icon('plus')+'Nieuw blad','primary wide')}<div class="notelist">${rows()}</div></aside>
        ${sheet()}
      </div>
    </section>`
  }
  function loaded() {
    if(!editing()) return
    $('#note-text').value=current.text
    status()
    keyboard()
  }
  function action(act,b) {
    if(!editing()) return
    switch(act) {
      case 'author':
        if(author===b.dataset.author||!authors.includes(b.dataset.author)||(dirty&&!save())) break
        author=b.dataset.author
        try {localStorage.setItem('suus-boek',author)} catch {}
        list=read()
        choose(list[0])
        $('.authors').innerHTML=tabs()
        redraw()
        break
      case 'newNote': case 'selectNote':
        if(dirty&&!save()) return
        list=read()
        choose(act==='newNote'?null:list.find(n=>n.id===b.dataset.note))
        redraw(act==='newNote')
        break
      case 'tint':
        current.color=Number(b.dataset.tint)
        $('.sheet').dataset.tint=current.color
        $('.note-tools').innerHTML=tools()
        save()
        break
      case 'stickers':
        modal('Kies een sticker',`<div class="sticker-list">${stickers.map(([id,n])=>
          btn('stick',img('spullen/'+id),'sticker',`data-sticker="${id}" ${label(n)} aria-pressed="${id===current.sticker}"`)).join('')}</div>`)
        break
      case 'stick':
        current.sticker=b.dataset.sticker
        $('.cover-sticker').innerHTML=img('spullen/'+current.sticker)
        $('#dialog').close()
        save()
        break
      case 'noteIdea': {
        const index=Math.floor(Math.random()*(tips.length-1))
        prompt=prompt===-1?Math.floor(Math.random()*tips.length):index>=prompt?index+1:index
        $('#inspiration').hidden=false
        $('#inspiration').innerHTML=icon('plus')+'<span>'+tips[prompt]+'</span>'
        break
      }
      case 'useIdea': {
        const el=$('#note-text')
        el.value+=(el.value?'\n':'')+tips[prompt].replace(/…$/,'')+' '
        current.text=el.value
        $('#inspiration').hidden=true
        el.focus()
        el.setSelectionRange(el.value.length,el.value.length)
        el.scrollTop=el.scrollHeight
        save()
        break
      }
      case 'delNote':
        if(!saved||dirty) break
        modal('Dit blad weggooien?',`<p>Je verwijdert alleen <b>“${esc(nameOf(current))}”</b>. Dit kun je niet terugdraaien.</p>
          <div class="actions">${btn('close','Bewaren')+btn('removeNote',icon('trash')+'Ja, weggooien','danger')}</div>`)
        break
      case 'removeNote':
        $('#dialog').close()
        try {
          if(saved && localStorage.getItem(prefix()+current.id)===saved) {
            localStorage.removeItem(prefix()+current.id)
            notice('Blad verwijderd.')
          } else notice('Dit blad is ondertussen veranderd.')
          list=read()
          choose(list[0])
          redraw()
        } catch {notice('Verwijderen lukt nu niet.')}
        break
      case 'retryNote': save(); break
      case 'stopTyping': document.activeElement?.blur(); break
    }
  }
  function keyboard() {
    const small=editing() && window.visualViewport && visualViewport.height<window.innerHeight*.8
    document.body.classList.toggle('typing',!!small)
    if(small) {
      document.body.style.setProperty('--key-height',visualViewport.height+'px')
      document.body.style.setProperty('--key-top',visualViewport.offsetTop+'px')
    }
  }
  window.visualViewport?.addEventListener('resize',keyboard)
  window.visualViewport?.addEventListener('scroll',keyboard)
  document.addEventListener('input',e=>{
    if(!['note-text','note-title'].includes(e.target.id)) return
    current[e.target.id==='note-text'?'text':'title']=e.target.value
    save()
  })
  window.addEventListener('beforeunload',event=>{
    if(dirty && !save()) {
      event.preventDefault()
      event.returnValue=true
    }
  })
  window.addEventListener('storage',e=>{
    if(!e.key?.startsWith(prefix())||!editing()) return
    list=read()
    $('.notelist').innerHTML=rows()
    if(e.key===prefix()+current.id && !dirty && !document.activeElement?.matches('textarea,input') && !$('#dialog').open) {
      choose(list.find(n=>n.id===current.id)||list[0])
      redraw()
    }
  })
  return {view,loaded,action,canLeave:()=>!dirty||save()}
}
