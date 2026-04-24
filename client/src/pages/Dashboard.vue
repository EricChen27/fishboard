<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "../lib/api";

interface Link {
  _id: string;
  label: string;
  url: string;
  platform: string;
  order: number;
}

const PLATFORMS = [
  "github", "x", "reddit", "discord", "roblox",
  "youtube", "twitch", "instagram", "tiktok", "linkedin",
  "website", "other",
];

const links = ref<Link[]>([]);
const loading = ref(true);
const error = ref("");

const form = ref({ label: "", url: "", platform: "other" });
const adding = ref(false);

async function load() {
  loading.value = true;
  try {
    const { data } = await api.get("/links");
    links.value = data.links;
  } catch (e: any) {
    error.value = e.response?.data?.error || e.message;
  } finally {
    loading.value = false;
  }
}

async function add() {
  adding.value = true;
  error.value = "";
  try {
    const { data } = await api.post("/links", form.value);
    links.value.push(data.link);
    form.value = { label: "", url: "", platform: "other" };
  } catch (e: any) {
    error.value = e.response?.data?.error || e.message;
  } finally {
    adding.value = false;
  }
}

async function remove(id: string) {
  if (!confirm("Delete this link?")) return;
  await api.delete(`/links/${id}`);
  links.value = links.value.filter((l) => l._id !== id);
}

onMounted(load);
</script>

<template>
  <div class="container stack">
    <div>
      <h1 class="h1">Your links</h1>
      <p class="muted">These appear on your public profile.</p>
    </div>

    <div class="card stack">
      <h2 class="h2">Add a link</h2>
      <form @submit.prevent="add" class="stack">
        <div class="row">
          <div style="flex: 1;">
            <label class="label">Label</label>
            <input class="input" v-model="form.label" required maxlength="60" placeholder="My Discord" />
          </div>
          <div style="width: 160px;">
            <label class="label">Platform</label>
            <select class="select" v-model="form.platform">
              <option v-for="p in PLATFORMS" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
        </div>
        <div>
          <label class="label">URL</label>
          <input class="input" type="url" v-model="form.url" required placeholder="https://..." />
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <div>
          <button class="btn" :disabled="adding">{{ adding ? "..." : "Add link" }}</button>
        </div>
      </form>
    </div>

    <div class="stack">
      <p v-if="loading" class="muted">Loading...</p>
      <p v-else-if="!links.length" class="muted">No links yet.</p>
      <div v-for="link in links" :key="link._id" class="link-item">
        <div>
          <div>{{ link.label }}</div>
          <div class="badge">{{ link.platform }} · {{ link.url }}</div>
        </div>
        <button class="btn danger" @click="remove(link._id)">Delete</button>
      </div>
    </div>
  </div>
</template>
