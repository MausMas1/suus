// Speeltijden keren terug totdat de kassier de zaal vrijmaakt.
export const films = [
  { id: 'draak', name: 'De Drakenvallei', hall: 1, duration: 85, times: ['13:00','15:00','18:00'] },
  { id: 'poes', name: 'Sterrenpoes', hall: 2, duration: 75, times: ['13:30','16:00','18:30'] },
  { id: 'zee', name: 'Het Koraalrijk', hall: 3, duration: 90, times: ['14:00','16:30','19:00'] }
]
export const food = [
  { id: 'popcorn', name: 'Popcorn', price: 3 },
  { id: 'cola', name: 'Cola', price: 2 },
  { id: 'ijs', name: 'IJsje', price: 2 },
  { id: 'nachos', name: "Nacho’s", price: 4 },
  { id: 'sap', name: 'Sinaasappelsap', price: 2 },
  { id: 'snoep', name: 'Snoep', price: 3 }
]
export const price = 5
export const rows = ['A','B','C','D']
export const seats = rows.flatMap(row => Array.from({length:8},(_,i) => row+(i+1)))
export const movie = o => films.find(f => f.id === o.film)
export const items = o => food.filter(f => o.cart[f.id])
export const sum = o => o.seats.length * price + items(o).reduce((a,f) => a+f.price*o.cart[f.id],0)
export const fresh = () => ({film:'', time:'', seats:[], cart:{}, name:''})
export const busySeats = (all, film, time) => new Set(all.filter(o => o.film === film && o.time === time).flatMap(o => o.seats))
export function valid(o) {
  return o && typeof o.name === 'string' && o.name.length <= 40 &&
    Array.isArray(o.seats) && o.seats.every(s => seats.includes(s)) && new Set(o.seats).size === o.seats.length &&
    (!o.film ? !o.seats.length && !o.time : movie(o)?.times.includes(o.time)) &&
    o.cart && Object.keys(o.cart).every(id => food.some(f => f.id === id) &&
      Number.isInteger(o.cart[id]) && o.cart[id] >= 0 && o.cart[id] <= 99)
}
let connection
export function openDB() {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open('suus-de-bioscoop',1)
    req.onupgradeneeded = () => {
      const shop = req.result.createObjectStore('kassa',{keyPath:'id',autoIncrement:true})
      // Eén unieke sleutel per stoel, film en tijd, ook met twee tabbladen open.
      shop.createIndex('stoel','keys',{unique:true, multiEntry:true})
    }
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      connection = req.result
      connection.onversionchange = () => connection.close()
      resolve()
    }
  })
}
function access(mode, run) {
  return new Promise((resolve,reject) => {
    const tx = connection.transaction('kassa',mode)
    let result, failure
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure || tx.error)
    const done = value => { result = value }
    const fail = err => { failure = new Error(err); tx.abort() }
    run(tx.objectStore('kassa'),done,fail)
  })
}
export function readAll() {
  return access('readonly',(store,done) => {
    const req = store.getAll()
    req.onsuccess = () => done(req.result.reverse())
  })
}
export function book(o,method) {
  if (!valid(o) || !sum(o) || (o.film && (!o.seats.length || !o.name.trim())) ||
      (!o.film && !method) || !['','pin','cash'].includes(method)) throw new Error('incomplete')
  const record = {...o, name:o.name.trim(), method, admitted:false, total:sum(o),
    keys:o.seats.map(s => [o.film,o.time,s].join('/'))}
  return access('readwrite',(store,done) => {
    const req = store.add(record)
    req.onsuccess = () => done({...record,id:req.result})
  })
}
export function update(id,action) {
  return access('readwrite',(store,done,fail) => {
    const req = store.get(id)
    req.onsuccess = () => {
      const o = req.result
      if (!o) return fail('gone')
      if (action === 'remove') { store.delete(id); return done(null) }
      if (action === 'admit' && o.method && o.film && !o.admitted) o.admitted = true
      else if (['pin','cash'].includes(action) && !o.method) o.method = action
      else return fail('changed')
      store.put(o)
      done(o)
    }
  })
}
export function clearOrders(ids) {
  // Alleen de getoonde bestellingen, nooit een nieuwere uit een ander venster.
  return access('readwrite',store => ids.forEach(id => store.delete(id)))
}
