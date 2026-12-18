/** Nuxt announces itself on every page it renders, which only helps automated attacks. */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('beforeResponse', event => removeResponseHeader(event, 'x-powered-by'))
})
