import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "./stores/auth";

const routes = [
  { path: "/", redirect: "/dashboard" },
  { path: "/login", component: () => import("./pages/Login.vue") },
  { path: "/signup", component: () => import("./pages/Signup.vue") },
  {
    path: "/dashboard",
    component: () => import("./pages/Dashboard.vue"),
    meta: { auth: true },
  },
  {
    path: "/settings",
    component: () => import("./pages/Settings.vue"),
    meta: { auth: true },
  },
  { path: "/u/:username", component: () => import("./pages/Profile.vue") },
  { path: "/:pathMatch(.*)*", component: () => import("./pages/NotFound.vue") },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuth();
  if (!auth.ready) await auth.fetchMe();
  if (to.meta.auth && !auth.user) return "/login";
  if ((to.path === "/login" || to.path === "/signup") && auth.user) return "/dashboard";
});

export default router;
