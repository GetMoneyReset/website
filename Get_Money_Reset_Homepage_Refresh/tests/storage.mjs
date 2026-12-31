import { createServer } from 'node:http'

// The Blob library doesn't use the global fetch, so it talks to a small local server instead.
// Every file exists except the one named in `missing`.
export async function startStorage() {
  const storage = { missing: undefined, close() { server.close(); server.closeAllConnections() } }
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').searchParams.get('url')
    const gone = path === storage.missing
    res.writeHead(gone ? 404 : 200, { 'content-type': 'application/json' })
    res.end(JSON.stringify(gone ? { error: { code: 'not_found', message: 'missing' } } :
      { url: 'https://store.example/' + path, pathname: path, size: 1000, uploadedAt: new Date().toISOString() }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${server.address().port}`
  return storage
}
