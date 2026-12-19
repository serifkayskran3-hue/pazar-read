// Read-only clients. One set of credentials per request, fixed destinations.
function required(value, name) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value))
    throw new TypeError('Missing or invalid ' + name)
  return value.trim()
}

export function requestFor(site, options = {}) {
  const {authorization, agent, token, key, secret, page = 0, keywords, marketplaceId} = options
  const headers = {accept: 'application/json'}
  let url
  switch (site) {
    case 'trendyol':
      url = 'https://apigw.trendyol.com/integration/product/product-categories'
      headers.Authorization = required(authorization, 'authorization')
      headers['User-Agent'] = required(agent, 'agent')
      break
    case 'hepsiburada':
      if (!Number.isSafeInteger(page) || page < 0) throw new RangeError('Invalid page')
      url = 'https://mpop-sit.hepsiburada.com/product/api/categories/get-all-categories?leaf=true&status=ACTIVE&available=true&version=1&page=' + page + '&size=1000'
      headers.Authorization = required(authorization, 'authorization')
      headers['User-Agent'] = required(agent, 'agent')
      break
    case 'n11':
      url = 'https://api.n11.com/cdn/categories'
      headers.appKey = required(key, 'key')
      headers.appSecret = required(secret, 'secret')
      break
    case 'pazarama':
      url = 'https://isortagimapi.pazarama.com/product/getCategoryTree'
      headers.Authorization = 'Bearer ' + required(token, 'token')
      break
    case 'amazon':
      url = 'https://sellingpartnerapi-eu.amazon.com/catalog/2022-04-01/items?' +
        new URLSearchParams({keywords: required(keywords, 'keywords'),
                             marketplaceIds: required(marketplaceId, 'marketplaceId')})
      headers['x-amz-access-token'] = required(token, 'token')
      headers['User-Agent'] = required(agent, 'agent')
      break
    default: throw new RangeError('Unsupported marketplace')
  }
  return {url, headers}
}

export async function readCatalog(site, options, transport = fetch) {
  const {url, headers} = requestFor(site, options)
  const response = await transport(url, {method: 'GET', redirect: 'error',
    signal: AbortSignal.timeout(15000), headers})
  if (!response.ok) throw Object.assign(new Error(site + ' HTTP ' + response.status),
    {status: response.status, retryAfter: response.headers?.get('retry-after')})
  try { return await response.json() }
  catch { throw new Error(site + ' invalid JSON response') }
}

// Feed an array of category roots after extracting the provider's response envelope.
export function* leafPaths(roots, parent = []) {
  if (!Array.isArray(roots)) throw new TypeError('Expected category array')
  for (const node of roots) {
    const id = node.id ?? node.categoryId
    const path = [...parent, required(node.name ?? node.categoryName ?? node.displayName, 'name')]
    const children = node.subCategories ?? node.subcategories ?? node.children ?? node.childs ?? node.subs ?? []
    if (!Array.isArray(children)) throw new TypeError('Invalid children')
    if (children.length) yield* leafPaths(children, path)
    else {
      if (!Number.isSafeInteger(id) && !(typeof id === 'string' && id.trim()))
        throw new TypeError('Invalid category ID')
      yield {id: String(id), path}
    }
  }
}
