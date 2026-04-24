<script setup lang="ts">
import { RouterView, RouterLink, useRoute } from "vue-router";
import { computed } from "vue";
import { useAuth } from "./stores/auth";

const auth = useAuth();
const route = useRoute();
const showNav = computed(() => !route.path.startsWith("/u/"));
</script>

<template>
  <div v-if="showNav && auth.user" class="nav">
    <div>
      <RouterLink to="/dashboard" :class="{ active: route.path === '/dashboard' }">Links</RouterLink>
      <RouterLink to="/settings" :class="{ active: route.path === '/settings' }">Settings</RouterLink>
      <RouterLink :to="`/u/${auth.user.username}`">View profile</RouterLink>
    </div>
    <button class="btn ghost" @click="auth.logout()">Sign out</button>
  </div>
  <RouterView />
</template>
