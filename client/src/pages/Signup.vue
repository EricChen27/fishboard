<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuth } from "../stores/auth";

const email = ref("");
const username = ref("");
const password = ref("");
const error = ref("");
const busy = ref(false);
const auth = useAuth();
const router = useRouter();

async function submit() {
  busy.value = true;
  error.value = "";
  try {
    await auth.signup(email.value, username.value, password.value);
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
      <h1 class="h1">Create account</h1>
      <form @submit.prevent="submit" class="stack">
        <div>
          <label class="label">Email</label>
          <input class="input" type="email" required v-model="email" autocomplete="email" />
        </div>
        <div>
          <label class="label">Username</label>
          <input class="input" required minlength="3" maxlength="24" pattern="[a-z0-9_-]+" v-model="username" autocomplete="username" />
          <p class="muted" style="margin-top: 6px;">a-z, 0-9, _ or -</p>
        </div>
        <div>
          <label class="label">Password</label>
          <input class="input" type="password" required minlength="8" v-model="password" autocomplete="new-password" />
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <button class="btn" :disabled="busy">{{ busy ? "..." : "Sign up" }}</button>
      </form>
      <p class="muted">Have an account? <RouterLink to="/login" style="color: var(--primary)">Sign in</RouterLink></p>
    </div>
  </div>
</template>
