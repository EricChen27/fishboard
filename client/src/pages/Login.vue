<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuth } from "../stores/auth";

const email = ref("");
const password = ref("");
const error = ref("");
const busy = ref(false);
const auth = useAuth();
const router = useRouter();

async function submit() {
  busy.value = true;
  error.value = "";
  try {
    await auth.login(email.value, password.value);
    router.push("/dashboard");
  } catch (e: any) {
    error.value = e.response?.data?.error || e.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="container" style="max-width: 380px; padding-top: 80px;">
    <div class="card stack">
      <h1 class="h1">Sign in</h1>
      <form @submit.prevent="submit" class="stack">
        <div>
          <label class="label">Email</label>
          <input class="input" type="email" required v-model="email" autocomplete="email" />
        </div>
        <div>
          <label class="label">Password</label>
          <input class="input" type="password" required minlength="8" v-model="password" autocomplete="current-password" />
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <button class="btn" :disabled="busy">{{ busy ? "..." : "Sign in" }}</button>
      </form>
      <p class="muted">No account? <RouterLink to="/signup" style="color: var(--primary)">Create one</RouterLink></p>
    </div>
  </div>
</template>
