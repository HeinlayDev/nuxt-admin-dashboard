<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>

<template>
  <main class="state-box">
    <h1>{{ error.statusCode === 404 ? 'Page not found' : 'Something went wrong' }}</h1>
    <p>{{ error.statusMessage || error.message }}</p>
    <button class="btn" @click="clearError({ redirect: '/' })">Back to dashboard</button>
  </main>
</template>
