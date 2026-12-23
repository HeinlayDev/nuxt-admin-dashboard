<script setup lang="ts">
import type { ThemeMode } from '~/composables/useTheme'

useHead({ title: 'Settings · Admin' })

const profile = useProfile()
const { mode, setMode } = useTheme()

// Local copy so the form can be edited and then saved (or not).
const form = reactive({ name: profile.name, email: profile.email })
watch(() => [profile.name, profile.email], ([name, email]) => {
  form.name = name ?? ''
  form.email = email ?? ''
})

const saved = ref(false)
const error = ref('')

function saveProfile() {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'Please enter a name.'
    return
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    error.value = 'Please enter a valid email address.'
    return
  }
  profile.save({ name: form.name.trim(), email: form.email.trim() })
  saved.value = true
  setTimeout(() => (saved.value = false), 2500)
}

const themes: { value: ThemeMode, label: string, hint: string }[] = [
  { value: 'system', label: 'System', hint: 'Follow your device' },
  { value: 'light', label: 'Light', hint: 'Always light' },
  { value: 'dark', label: 'Dark', hint: 'Always dark' },
]
</script>

<template>
  <div class="page narrow">
    <header class="page-head">
      <div>
        <h1>Settings</h1>
        <p class="muted">Saved in this browser only, since the demo has no login</p>
      </div>
    </header>

    <section class="card">
      <h2>Profile</h2>
      <form class="form" novalidate @submit.prevent="saveProfile">
        <label>
          <span>Name</span>
          <input id="profile-name" v-model="form.name" class="field" autocomplete="name">
        </label>
        <label>
          <span>Email</span>
          <input id="profile-email" v-model="form.email" class="field" type="email" autocomplete="email">
        </label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="row">
          <button class="btn primary" type="submit">Save profile</button>
          <span v-if="saved" class="ok" role="status">Saved</span>
        </div>
      </form>
    </section>

    <section class="card">
      <h2>Appearance</h2>
      <div class="themes" role="radiogroup" aria-label="Theme">
        <label v-for="t in themes" :key="t.value" class="theme" :class="{ active: mode === t.value }">
          <input type="radio" name="theme" :value="t.value" :checked="mode === t.value" @change="setMode(t.value)">
          <strong>{{ t.label }}</strong>
          <span class="muted small">{{ t.hint }}</span>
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
