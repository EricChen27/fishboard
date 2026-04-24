<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuth } from "../stores/auth";
import { api } from "../lib/api";

const auth = useAuth();
const displayName = ref("");
const bio = ref("");
const ghToken = ref("");
const savingProfile = ref(false);
const savingToken = ref(false);
const profileMsg = ref("");
const tokenMsg = ref("");
const error = ref("");

onMounted(() => {
  if (auth.user) {
    displayName.value = auth.user.displayName;
    bio.value = auth.user.bio;
  }
});

async function saveProfile() {
  savingProfile.value = true;
  profileMsg.value = "";
  try {
    await auth.updateProfile({ displayName: displayName.value, bio: bio.value });
    profileMsg.value = "Saved";
  } catch (e: any) {
    error.value = e.response?.data?.error || e.message;
  } finally {
    savingProfile.value = false;
  }
}

async function saveToken() {
  savingToken.value = true;
  tokenMsg.value = "";
  try {
    await api.put("/github/token", { token: ghToken.value });
    ghToken.value = "";
    await auth.fetchMe();
    tokenMsg.value = "GitHub token saved";
  } catch (e: any) {
    error.value = e.response?.data?.error || e.message;
  } finally {
    savingToken.value = false;
  }
}

async function clearToken() {
  await api.delete("/github/token");
  await auth.fetchMe();
  tokenMsg.value = "Removed";
}
</script>

<template>
  <div class="container stack">
    <h1 class="h1">Settings</h1>

    <div class="card stack">
      <h2 class="h2">Profile</h2>
      <div>
        <label class="label">Display name</label>
        <input class="input" v-model="displayName" maxlength="60" />
      </div>
      <div>
        <label class="label">Bio</label>
        <textarea class="textarea" rows="3" maxlength="200" v-model="bio"></textarea>
      </div>
      <div class="row">
        <button class="btn" :disabled="savingProfile" @click="saveProfile">
          {{ savingProfile ? "..." : "Save profile" }}
        </button>
        <span class="muted">{{ profileMsg }}</span>
      </div>
    </div>

    <div class="card stack">
      <h2 class="h2">GitHub</h2>
      <p class="muted">
        Personal access token (classic, scope <code>read:user</code>). Shown on your public page as followers, repos, and recent commits.
      </p>
      <p class="muted" v-if="auth.user?.hasGithubToken">✓ Token configured</p>
      <div>
        <label class="label">{{ auth.user?.hasGithubToken ? "Replace token" : "Add token" }}</label>
        <input class="input" type="password" v-model="ghToken" placeholder="ghp_..." />
      </div>
      <div class="row">
        <button class="btn" :disabled="savingToken || !ghToken" @click="saveToken">
          {{ savingToken ? "..." : "Save token" }}
        </button>
        <button v-if="auth.user?.hasGithubToken" class="btn danger" @click="clearToken">Remove</button>
        <span class="muted">{{ tokenMsg }}</span>
      </div>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>
