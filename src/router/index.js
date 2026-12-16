import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import CatalogView from "@/views/CatalogView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView
    },
    {
      path: "/catalog",
      name: "catalog",
      component: CatalogView
    },
    {
      path: "/property/:id",
      name: "detail",
      alias: ["/item/:id"],
      component: () => import("@/views/DetailView.vue")
    },
    {
      path: "/collection",
      name: "collection",
      component: () => import("@/views/CollectionView.vue")
    },
    {
      path: "/checkout",
      name: "checkout",
      component: () => import("@/views/CheckoutView.vue")
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundView.vue")
    }
  ],
  scrollBehavior() {
    return { top: 0, behavior: "smooth" };
  }
});

export default router;
