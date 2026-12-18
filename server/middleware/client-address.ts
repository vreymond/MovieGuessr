/** Keeps the address of the client, which API calls made while rendering a page do not carry. */
export default defineEventHandler((event) => {
  // Cloudflare always sets this header itself. Elsewhere, any client could forge it.
  event.context.clientAddress ??= event.context.cloudflare
    ? getRequestHeader(event, 'cf-connecting-ip')
    : getRequestIP(event)
})
