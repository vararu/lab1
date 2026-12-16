import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router";
import "./assets/scss/style.scss";
import App from "./App.vue";

const STORAGE_COLLECTION_KEY = "real_estate_collection_v1";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

// Автоматическая синхронизация хранилища коллекции с localStorage через $subscribe
import { useCompareStore } from "./stores/collection";
const compareStore = useCompareStore(pinia);
compareStore.$subscribe((_mutation, state) => {
  localStorage.setItem(
    STORAGE_COLLECTION_KEY,
    JSON.stringify({
      compareIds: state.compareIds,
      selectedMortgageId: state.selectedMortgageId,
      submittedApplications: state.submittedApplications
    })
  );
});

app.mount("#app");
