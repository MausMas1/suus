const paths = {
  house:'<path d="M3 11l9-8 9 8v9h-6v-6H9v6H3Z"/>',
  print:'<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17.5 11.5h.2"/>',
  game:'<rect x="7" y="3" width="14" height="17" rx="3"/><path d="M3 7v12a3 3 0 0 0 3 3h10M14 7l1.5 3 3 .9-2.2 2.2.4 3-2.7-1.6-2.7 1.6.4-3L9.5 11l3-.9z"/>',
  ticket:'<path d="M3 5h18c.6 0 1 .5 1 1v3a3 3 0 0 0 0 6v3c0 .5-.4 1-1 1H3c-.6 0-1-.5-1-1v-3a3 3 0 0 0 0-6V6c0-.5.4-1 1-1Z"/><path d="M15 5v2m0 4v2m0 4v2"/>',
  sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink:'<path d="M9 4v5H4m16 0h-5V4m-6 16v-5H4m16 0h-5v5"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  edit:'<path d="m3 21 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16zM14 6l4 4"/>',
  pay:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h3"/>',
  coin:'<circle cx="12" cy="12" r="10"/><path d="M16 8a4.8 5.5 0 1 0 0 8m-9-5h7m-7 3h7"/>',
  cash:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3.3"/><path d="M5.5 12h.2m12.6 0h.2"/>',
  wifi:'<path d="M7 18H6a5 5 0 1 1 .9-9.9A7 7 0 0 1 20 11a4 4 0 0 1-1 7m-9-3 3 3 4-5"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2"/>',
  stamp:'<path d="M5 21h14M3 17h18l-1-4-5-1c-1-2 1-4 1-6a4 4 0 0 0-8 0c0 2 2 4 1 6l-5 1z"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 14h12l1-14m-9 4v6m4-6v6"/>',
  reset:'<path d="M3 5v5h5m-5 0a9 9 0 1 1 2 8"/>',
  tap:'<path d="M5 10q2 2 0 4m4-7q3 5 0 10m4-13q5 8 0 16m4-18q7 10 0 20"/>',
  spark:'<path d="M10 3c0 5-3 9-8 9 5 0 8 3 8 9 0-6 3-9 8-9-5 0-8-4-8-9Zm9-2v6m-3-3h6"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1m3.9 4h.1m3.9 4h.1M8 16h.1M16 8h.1"/>',
  list:'<path d="M7 4h12v17l-3.5-2-3.5 2-3.5-2L5 21V4h2Zm2 5h6m-6 5h4"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
}
export const icon = (id,cls='') => `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg>`
export const img = (id,cls='') => `<img src="assets/${id}.webp" alt="" class="${cls}" draggable="false">`
const chars = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
export const esc = text => String(text).replace(/[&<>"']/g,ch=>chars[ch])
export const currency = amount => `€ ${amount}`
export const number = o => '#'+String(o.id).padStart(3,'0')
export const btn = (act,html,cls='glass',attributes='') => `<button type="button" class="${cls}" data-do="${act}" ${attributes}>${html}</button>`
export const label = str => `aria-label="${esc(str)}"`
export const sparks = `<svg viewBox="0 0 66 64" aria-hidden="true" class="sparks"><path fill="#ffbf34" d="M42 6Q45 21 60 24 45 27 42 43 39 27 24 24 39 21 42 6Z"/><path fill="#ffe991" d="M42 6Q45 21 60 24L42 25 24 24Q39 21 42 6Z"/><path fill="#ffd658" d="M16 29Q17 40 28 41 17 42 16 53 15 42 4 41 15 40 16 29ZM51 44Q52 51 59 52 52 53 51 60 50 53 43 52 50 51 51 44Z"/></svg>`

let ctx
export let sound = true
try { sound = localStorage.getItem('suus-sound') !== 'off' } catch {}
export function toggleSound() {
  sound = !sound
  try { localStorage.setItem('suus-sound',sound?'on':'off') } catch {}
}
export function effect(kind='tick') {
  if (!sound) return
  try {
    ctx ??= new AudioContext()
    if(ctx.state === 'suspended') ctx.resume().catch(()=>{})
    const s = ctx.currentTime
    const tone = (from,to,duration,delay=0,volume=.07) => {
      const o=ctx.createOscillator(), g=ctx.createGain(), start=s+delay
      o.type = 'sine'
      o.frequency.setValueAtTime(from,start)
      o.frequency.exponentialRampToValueAtTime(to,start+duration)
      g.gain.setValueAtTime(0,start)
      g.gain.linearRampToValueAtTime(volume,start+.007)
      g.gain.exponentialRampToValueAtTime(.0001,start+duration)
      o.connect(g).connect(ctx.destination); o.start(start); o.stop(start+duration+.01)
    }
    if(kind==='done') { tone(1120,1120,.55,0,.065); tone(1650,1650,.55,.09,.04); tone(2240,2230,.34,.09,.022) }
    else if(kind==='stamp') { tone(176,42,.22,0,.22); tone(270,110,.11,.08,.08) }
    else if(kind==='plus') tone(470,995,.15)
    else if(kind==='minus') tone(515,235,.135)
    else if(kind==='cash') { tone(1350,1365,.13); tone(1870,1850,.22,.038,.045) }
    else tone(480,600,.08,0,.05)
  } catch { /* Ook speelbaar zonder geluid. */ }
}
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors=['#ffda4b','#ff477e','#69efce','#a78bff','#ff914e','#fff']
  const container=document.querySelector('#celebrate')
  container.replaceChildren()
  for(let i=0;i<65;i++) {
    const piece=document.createElement('i')
    piece.style.background=colors[i%colors.length]
    const x=Math.random()*100
    container.append(piece)
    const anim=piece.animate([
      {transform:`translate(${x}vw,-4vh) rotate(0)`,opacity:1},
      {transform:`translate(${x+Math.random()*18-9}vw,103vh) rotate(${360+Math.random()*850}deg)`,opacity:.35}
    ],{duration:1100+Math.random()*1100,delay:Math.random()*450,easing:'ease-in'})
    anim.onfinish = () => piece.remove()
  }
}
