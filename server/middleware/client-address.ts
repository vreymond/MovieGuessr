/** Finds the address of the client, also for API calls made while rendering a page. */
export default defineEventHandler((event) => {
  // Nitro attaches the context of the page request to these internal calls. A real request never has one.
  const { __unenv__: pageContext } = event.node.req as { __unenv__?: { clientAddress?: string } }

  // Cloudflare always sets this header itself. Elsewhere, any client could forge it.
  event.context.clientAddress = pageContext?.clientAddress ?? (event.context.cloudflare
    ? getRequestHeader(event, 'cf-connecting-ip')
    : getRequestIP(event))
})
