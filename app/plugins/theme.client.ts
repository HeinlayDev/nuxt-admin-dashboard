// Restore the saved theme as soon as the app starts in the browser.
export default defineNuxtPlugin(() => {
  useTheme().load()
})
