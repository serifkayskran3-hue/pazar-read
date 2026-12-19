# Pazar Read

A dependency-free Node.js 22+ starter library for reading marketplace catalogs and
flattening nested category trees. Experimental. Tests use simulated responses.
No live seller integration has been verified. MIT licensed.

## Türkçe

Dört pazaryerinden kategori okumak ve Amazon Avrupa kataloğunda ürün aramak için
deneysel Node.js kütüphanesi. Yalnızca GET istekleri gönderir. Kurulum için klasörü
açıp `npm test` çalıştırın. Canlı mağaza hesabı gerekmez.

Aşağıdaki örneği `demo.mjs` adıyla aynı klasöre kaydedip `node demo.mjs` çalıştırın.
Örnek veriyle her son kategorinin kodunu ve tam yolunu alırsınız.

~~~js
import {leafPaths} from './index.mjs'
const roots = [{name:'Evcil Hayvan', children:[
  {name:'Kedi', children:[{id:'007',name:'Kum'}]}
]}]
for (const {id,path} of leafPaths(roots)) console.log(id, path.join(' > '))
// 007 Evcil Hayvan > Kedi > Kum
~~~

## API

Run `npm test` offline. Import from `./index.mjs` on the server.
`readCatalog(site, options)` returns one raw JSON response. It rejects redirects,
times out after 15 seconds and exposes HTTP status and retryAfter on HTTP errors.
Manage pagination, authentication and refresh in your application.
`requestFor(site, options)` returns the URL and sensitive headers. Never log headers,
commit credentials or include seller data in issues. Verify each host and API
version with your provider before connecting. Keep tokens in environment variables.

| site | operation | options |
|---|---|---|
| trendyol | category tree | authorization (full Basic header), agent |
| hepsiburada | leaf categories, SIT test environment only | authorization, agent, page (default 0) |
| n11 | category tree, experimental | key, secret |
| pazarama | category tree, experimental | token (bare bearer token) |
| amazon | EU catalog search | token (LWA), agent, keywords, marketplaceId |

~~~js
import {readCatalog, leafPaths} from './index.mjs'
const body = await readCatalog('trendyol', {
  authorization: process.env.TY_AUTH,
  agent: process.env.TY_AGENT
})
const categories = [...leafPaths(body.categories)]
console.log(categories.length)
~~~

Pass a complete array of category roots to leafPaths. A missing children array
means a leaf. Check response envelopes and partial trees before importing.
Hepsiburada yalnızca test ortamına bağlanır. n11 ve Pazarama adreslerini
satıcı panelinde teyit edin. Anahtarları kaynak koda veya hata raporuna eklemeyin.

## References and contributions

[Trendyol](https://developers.trendyol.com/docs/trendyol-kategori-listesi-getcategorytree) ·
[Hepsiburada](https://developers.hepsiburada.com/) ·
[Amazon](https://developer-docs.amazon/sp-api/lang-en_us/reference/searchcatalogitems) ·
[n11 community guide](https://www.saystok.com/pazaryeri-api/n11/kategori-agaci) ·
[Pazarama community guide](https://www.saystok.com/pazaryeri-api/pazarama/kategori-agaci)

For changes, include a synthetic example and a regression test in test.mjs.
Please state the provider, environment, API version and expected behavior.
