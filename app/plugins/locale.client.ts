// Apply the saved language once the app has mounted, so the first render matches the server HTML.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    useI18n().loadSavedLocale()
  })
})
