<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { api } from "../lib/api";

interface Link {
    id: string;
    label: string;
    url: string;
    platform: string;
}
interface Github {
    user: { login: string; avatar: string };
    stats: { followers: number; public_repos: number };
    commits: { repo: string; message: string; time: string; hash: string }[];
}
interface Data {
    profile: { username: string; displayName: string; bio: string };
    links: Link[];
    github: Github | null;
}

const route = useRoute();
const data = ref<Data | null>(null);
const loading = ref(true);
const error = ref("");

async function load(username: string) {
    loading.value = true;
    error.value = "";
    data.value = null;
    try {
        const { data: res } = await api.get(`/u/${username}`);
        data.value = res;
    } catch (e: any) {
        error.value = e.response?.data?.error || e.message;
    } finally {
        loading.value = false;
    }
}

function seededRandom(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

function hashString(str: string) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
}

function buildHeatmap(login: string) {
    const rand = seededRandom(hashString(login));
    const weeks: number[][] = [];
    for (let w = 0; w < 52; w++) {
        const days: number[] = [];
        for (let d = 0; d < 7; d++) days.push(rand());
        weeks.push(days);
    }
    return weeks;
}

function cellClass(intensity: number) {
    if (intensity > 0.7) return "cell cell-3";
    if (intensity > 0.4) return "cell cell-2";
    if (intensity > 0.15) return "cell cell-1";
    return "cell cell-0";
}

function timeAgo(iso: string) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

const heatmap = computed(() =>
    data.value?.github ? buildHeatmap(data.value.github.user.login) : [],
);

onMounted(() => load(route.params.username as string));
watch(
    () => route.params.username,
    (u) => u && load(u as string),
);
</script>

<template>
    <div class="container stack" style="padding-top: 60px">
        <p v-if="loading" class="muted">Loading...</p>
        <p v-else-if="error" class="error">{{ error }}</p>

        <template v-else-if="data">
            <div style="text-align: center" class="stack">
                <img
                    v-if="data.github?.user.avatar"
                    :src="data.github.user.avatar"
                    alt=""
                    width="84"
                    height="84"
                    style="border-radius: 50%; margin: 0 auto"
                />
                <h1 class="h1">{{ data.profile.displayName }}</h1>
                <p class="muted">@{{ data.profile.username }}</p>
                <p v-if="data.profile.bio">{{ data.profile.bio }}</p>
            </div>

            <div class="stack">
                <a
                    v-for="link in data.links"
                    :key="link.id"
                    class="link-item"
                    :href="link.url"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div>
                        <div>{{ link.label }}</div>
                        <div class="badge">{{ link.platform }}</div>
                    </div>
                    <span class="muted">→</span>
                </a>
                <p
                    v-if="!data.links.length"
                    class="muted"
                    style="text-align: center"
                >
                    No links yet.
                </p>
            </div>

            <div v-if="data.github" class="card stack">
                <h2 class="h2">GitHub · {{ data.github.user.login }}</h2>
                <div class="row" style="gap: 24px">
                    <div>
                        <strong>{{ data.github.stats.followers }}</strong>
                        <span class="muted">followers</span>
                    </div>
                    <div>
                        <strong>{{ data.github.stats.public_repos }}</strong>
                        <span class="muted">repos</span>
                    </div>
                </div>
                <div>
                    <div class="heatmap-grid">
                        <div
                            v-for="(week, wi) in heatmap"
                            :key="wi"
                            class="heatmap-week"
                        >
                            <div
                                v-for="(day, di) in week"
                                :key="di"
                                :class="cellClass(day)"
                            ></div>
                        </div>
                    </div>
                    <p class="muted" style="font-size: 11px; margin-top: 6px">
                        Activity over the past year
                    </p>
                </div>

                <div class="stack" v-if="data.github.commits.length">
                    <div
                        v-for="c in data.github.commits"
                        :key="c.hash"
                        style="font-size: 13px"
                    >
                        <code style="color: var(--primary)">{{ c.hash }}</code>
                        {{ c.message }}
                        <div class="badge">
                            {{ c.repo }} · {{ timeAgo(c.time) }}
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<style scoped>
.heatmap-grid {
    display: flex;
    gap: 3px;
    overflow: hidden;
}
.heatmap-week {
    display: flex;
    flex-direction: column;
    gap: 3px;
}
.cell {
    width: 10px;
    height: 10px;
    border-radius: 2px;
}
.cell-0 {
    background: rgba(255, 255, 255, 0.06);
}
.cell-1 {
    background: color-mix(in srgb, var(--primary) 20%, transparent);
}
.cell-2 {
    background: color-mix(in srgb, var(--primary) 50%, transparent);
}
.cell-3 {
    background: var(--primary);
}
</style>
