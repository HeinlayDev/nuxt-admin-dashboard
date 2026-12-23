<script setup lang="ts">
import type { MessageKey } from '~/i18n/messages'
import type { ThemeMode } from '~/composables/useTheme'

const { t, locale, setLocale } = useI18n()
useHead(() => ({ title: `${t('settings.title')} · Admin` }))

const profile = useProfile()
const { mode, setMode } = useTheme()

// Local copy so the form can be edited and then saved (or not).
const form = reactive({ name: profile.name, email: profile.email })
watch(() => [profile.name, profile.email], ([name, email]) => {
  form.name = name ?? ''
  form.email = email ?? ''
})

const saved = ref(false)
// Holds a message key, so the error shows in whichever language is picked.
const error = ref<MessageKey | null>(null)

function saveProfile() {
  error.value = null
  if (!form.name.trim()) {
    error.value = 'settings.nameRequired'
    return
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    error.value = 'settings.emailInvalid'
    return
  }
  profile.save({ name: form.name.trim(), email: form.email.trim() })
  saved.value = true
  setTimeout(() => (saved.value = false), 2500)
}

const themes: { value: ThemeMode, label: MessageKey, hint: MessageKey }[] = [
  { value: 'system', label: 'settings.system', hint: 'settings.systemHint' },
  { value: 'light', label: 'settings.light', hint: 'settings.lightHint' },
  { value: 'dark', label: 'settings.dark', hint: 'settings.darkHint' },
]
</script>

<template>
  <div class="page narrow">
    <header class="page-head">
      <div>
        <h1>{{ t('settings.title') }}</h1>
        <p class="muted">{{ t('settings.subtitle') }}</p>
      </div>
    </header>

    <section class="card">
      <h2>{{ t('settings.profile') }}</h2>
      <form class="form" novalidate @submit.prevent="saveProfile">
        <label>
          <span>{{ t('settings.name') }}</span>
          <input id="profile-name" v-model="form.name" class="field" autocomplete="name">
        </label>
        <label>
          <span>{{ t('settings.email') }}</span>
          <input id="profile-email" v-model="form.email" class="field" type="email" autocomplete="email">
        </label>
        <p v-if="error" class="error" role="alert">{{ t(error) }}</p>
        <div class="row">
          <button class="btn primary" type="submit">{{ t('settings.save') }}</button>
          <span v-if="saved" class="ok" role="status">{{ t('settings.saved') }}</span>
        </div>
      </form>
    </section>

    <section class="card">
      <h2>{{ t('settings.appearance') }}</h2>
      <div class="themes" role="radiogroup" :aria-label="t('settings.theme')">
        <label v-for="th in themes" :key="th.value" class="theme" :class="{ active: mode === th.value }">
          <input type="radio" name="theme" :value="th.value" :checked="mode === th.value" @change="setMode(th.value)">
          <strong>{{ t(th.label) }}</strong>
          <span class="muted small">{{ t(th.hint) }}</span>
        </label>
      </div>
    </section>

    <section class="card">
      <h2>{{ t('settings.language') }}</h2>
      <div class="themes" role="radiogroup" :aria-label="t('settings.language')">
        <label v-for="l in LOCALES" :key="l.value" class="theme" :class="{ active: locale === l.value }">
          <input type="radio" name="language" :value="l.value" :checked="locale === l.value" @change="setLocale(l.value)">
          <strong :lang="l.value">{{ l.label }}</strong>
        </label>
      </div>
    </section>
  </div>
</template>

<style scoped>
.narrow { max-width: 720px; }
.form { display: grid; gap: 14px; margin-top: 14px; }
label { display: grid; gap: 6px; }
label > span { font-size: 13px; color: var(--muted); }
.row { display: flex; align-items: center; gap: 12px; }
.primary { background: var(--accent); border-color: var(--accent); color: var(--surface); font-weight: 600; }
.ok { color: var(--good); font-weight: 600; }
.error { margin: 0; color: var(--bad); }
.themes { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; margin-top: 14px; }
.theme { position: relative; padding: 14px; border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
.theme input { position: absolute; opacity: 0; pointer-events: none; }
.theme.active { border-color: var(--accent); background: var(--accent-soft); }
.theme:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
