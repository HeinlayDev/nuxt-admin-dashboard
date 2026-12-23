<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
const { t } = useI18n()
</script>

<template>
  <main class="state-box">
    <h1>{{ error.statusCode === 404 ? t('error.notFound') : t('error.generic') }}</h1>
    <p>{{ error.statusMessage || error.message }}</p>
    <button class="btn" @click="clearError({ redirect: '/' })">{{ t('error.back') }}</button>
  </main>
</template>
