// Zonder browser of pakketinstallatie uit te voeren met node --test tests/*.test.mjs.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {places, placeOf} from '../places.js'
import {cards} from '../cards.js'
import {banks, seats, oldLayout, busySeats, valid, sum, fresh, prepareOrder} from '../store.js'

test('Alle directe betalingen gaan zonder naam, ook een film met snacks',()=>{
  const film={...fresh(),film:'poes',time:'13:30',seats:['2'],cart:{cola:1}}
  for (const method of ['pin','cash']) {
    const paid=prepareOrder(film,method)
    assert.equal(paid.name,'')
    assert.equal(paid.total,7)
    assert.deepEqual(paid.keys,['poes/13:30/2'])
    assert.equal(prepareOrder({...film,name:'Oud kladje'},method).name,'')
    for (const p of places) {
      const sale={...fresh(p.id),cart:{[p.goods[0].id]:1}}
      assert.equal(prepareOrder(sale,method).name,'')
      assert.equal(prepareOrder({...sale,name:'Oud kladje'},method).name,'')
    }
  }
  assert.throws(()=>prepareOrder({...film,seats:[]},'pin'),/incomplete/)
  assert.throws(()=>prepareOrder(film,'anders'),/incomplete/)
})
test('Alleen reserveren voor een film vraagt om een achternaam',()=>{
  const film={...fresh(),film:'poes',time:'13:30',seats:['2']}
  assert.throws(()=>prepareOrder(film,''),/incomplete/)
  assert.throws(()=>prepareOrder({...film,name:'   '},''),/incomplete/)
  assert.throws(()=>prepareOrder({...fresh(),cart:{cola:1},name:'Test'},''),/incomplete/)
  assert.equal(prepareOrder({...film,name:'  De Vries '},'').name,'De Vries')
})

test('De twee banken hebben zeven unieke plaatsen. Oude kaartjes houden ze vrij.',()=>{
  assert.deepEqual(banks.map(b=>b.seats.length),[3,4])
  assert.deepEqual(seats,['1','2','3','4','5','6','7'])
  const old={name:'Test',film:'poes',time:'13:30',seats:['A1','B2'],cart:{cola:1}}
  assert.equal(placeOf(old).id,'bios')
  assert.ok(oldLayout(old))
  assert.equal(sum(old),12)
  const now={...old,place:'bios',seats:['1','5']}
  assert.ok(valid(now))
  assert.ok(!valid(old))
  assert.ok(!valid({...now,seats:['1','1']}))
  assert.ok(!valid({...now,seats:['8']}))
  assert.ok(!valid({...now,place:'friet'}))
  assert.deepEqual([...busySeats([old,now],'poes','13:30')],['1','5'])
  assert.equal(busySeats([old,now],'poes','16:00').size,0)
})
test('Negen kassa’s, zes artikelen per plek en vier complete speelkaarten',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size,9)
  const titles=new Set()
  for (const p of places){
    assert.equal(new Set(p.goods.map(item=>item.id)).size,6)
    const order=fresh(p.id)
    let total=0
    for(const item of p.goods){
      assert.ok(item.play && Number.isInteger(item.price) && item.price>0)
      order.cart[item.id]=2
      total+=item.price*2
      assert.ok(valid(order))
      assert.equal(sum(order),total)
    }
    assert.ok(!valid({...order,cart:{anders:1}}))
    assert.ok(!valid({...order,cart:{[p.goods[0].id]:-1}}))
    assert.equal(cards[p.id].length,4)
    for (const story of cards[p.id]){
      assert.ok(story.title && story.gear && story.steps.length===3 && story.steps.every(Boolean))
      titles.add(story.title)
    }
  }
  assert.equal(titles.size,36)
})
test('De offline lijst bevat de app, alle plaatjes, lettertypen en de knipvellen',()=>{
  const base=new URL('../',import.meta.url)
  const files=runInNewContext(readFileSync(new URL('sw.js',base),'utf8')+'\nFILES',{self:{addEventListener(){}}})
  const expected=['./',...readdirSync(base).filter(f=>f!=='sw.js' && /\.(js|html|webmanifest|pdf|css)$/.test(f)),
    ...readdirSync(new URL('assets/',base),{recursive:true}).filter(f=>/\.(webp|png|woff2)$/.test(f)).map(f=>'assets/'+f.replaceAll('\\','/'))]
  assert.deepEqual([...files].sort(),expected.sort())
  for(const p of places){
    assert.ok(files.includes('assets/plekken/'+p.id+'.webp'))
    for(const i of p.goods) assert.ok(files.includes('assets/'+(p.id==='bios'?'':'spullen/')+i.id+'.webp'))
  }
})
