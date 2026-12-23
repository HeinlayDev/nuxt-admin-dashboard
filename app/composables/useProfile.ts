// The signed-in admin's name and email, shown in the top bar and editable in Settings.
// There is no real login in this demo, so it is saved in localStorage only.
import { initials } from '~/utils/orders'

export interface Profile { name: string, email: string }

const STORAGE_KEY = 'admin-profile'
const DEFAULT_PROFILE: Profile = { name: 'Admin User', email: 'admin@example.com' }

export function useProfile() {
  const profile = useState<Profile>('profile', () => ({ ...DEFAULT_PROFILE }))

  onMounted(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
      if (saved?.name && saved?.email) profile.value = { name: String(saved.name), email: String(saved.email) }
    } catch {
      // Ignore broken or blocked storage and keep the default.
    }
  })

  function save(next: Profile) {
    profile.value = { ...next }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage blocked: the change lasts until the page reloads.
    }
  }

  return reactive({
    name: computed(() => profile.value.name),
    email: computed(() => profile.value.email),
    initials: computed(() => initials(profile.value.name)),
    save,
  })
}
