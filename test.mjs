import test from 'node:test'
import assert from 'node:assert/strict'
import {readCatalog, requestFor, leafPaths} from './index.mjs'
const basic = {authorization:'Basic fake', agent:'test'}
for (const [site, opts, host, field] of [
  ['trendyol', basic, 'apigw.trendyol.com','Authorization'],
  ['hepsiburada',basic,'mpop-sit.hepsiburada.com','Authorization'],
  ['amazon',{agent:'test',token:'demo',keywords:'ödül & yem',marketplaceId:'TR'},'sellingpartnerapi-eu.amazon.com','x-amz-access-token'],
  ['n11',{key:'key',secret:'demo'},'api.n11.com','appSecret'],
  ['pazarama',{token:'demo'},'isortagimapi.pazarama.com','Authorization']
]) {
  test(site, async () => {
    assert.throws(()=>requestFor(site,{}))
    const data = await readCatalog(site,opts,async (url, init)=>{
      assert.equal(new URL(url).hostname, host)
      assert.ok(init.headers[field])
      assert.equal(init.method,'GET')
      assert.equal(init.redirect,'error')
      assert.ok(!url.includes('demo'))
      if(site==='amazon') assert.equal(new URL(url).searchParams.get('keywords'),opts.keywords)
      return Response.json({ok:true})
    })
    assert.equal(data.ok,true)
  })
}
test('paths',()=>assert.deepEqual([...leafPaths([{name:'Pet',children:[{categoryId:'007',categoryName:'Kum'}]}])],[{id:'007',path:['Pet','Kum']}]))
test('invalid tree',()=>assert.throws(()=>[...leafPaths([{name:'test',children:{}}])]))
test('page',()=>assert.throws(()=>requestFor('hepsiburada',{...basic,page:-1})))
test('untrusted host',()=>assert.throws(()=>requestFor('https://example.org',basic)))
test('429',()=>assert.rejects(readCatalog('trendyol', basic,async()=>new Response('hidden',{status:429,headers:{'Retry-After':'20'}})),{status:429,retryAfter:'20',message:'trendyol HTTP 429'}))
test('bad JSON',()=>assert.rejects(readCatalog('trendyol',basic,async()=>new Response('oops')), /invalid JSON/))
