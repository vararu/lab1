// Точка входа приложения (ES-модуль)
import "../scss/style.scss";
import {
  fetchProperties,
  fetchMortgageRequests,
  createMortgageRequest
} from "./api.js";
import {
  MAX_COMPARE_ITEMS,
  setLoaderVisible,
  showErrorBanner,
  updateCompareStatusUI,
  renderCatalog,
  populatePropertySelect,
  renderMortgageRequests,
  renderCompareTable
} from "./ui.js";

const COMPARE_STORAGE_KEY = "realty_compare_list";

// Состояние приложения
let propertiesCache = [];
let compareList = loadCompareList();

function loadCompareList() {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCompareList(list) {
  try {
    localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.error("Ошибка сохранения списка сравнения:", error);
  }
}

// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ КАТАЛОГА (GET /properties)
// ==========================================
async function initCatalogPage() {
  const container = document.querySelector("#catalog-container");
  if (!container) return;

  setLoaderVisible("#catalog-loader", true);
  showErrorBanner("#catalog-error", "");

  try {
    propertiesCache = await fetchProperties();
    renderCatalog(propertiesCache, compareList);
  } catch (error) {
    console.error(error);
    showErrorBanner(
      "#catalog-error",
      `Не удалось загрузить каталог недвижимости с сервера. Убедитесь, что json-server запущен на порту 3000. (${error.message})`
    );
  } finally {
    setLoaderVisible("#catalog-loader", false);
  }

  // Делегирование клика по кнопке "Сравнить" (ЛР5 + ЛР6)
  container.addEventListener("click", (event) => {
    const compareBtn = event.target.closest('button[data-action="compare"]');
    if (!compareBtn) return;

    const propertyId = String(compareBtn.dataset.id);
    const existingIndex = compareList.findIndex((item) => String(item.id) === propertyId);

    if (existingIndex !== -1) {
      compareList.splice(existingIndex, 1);
      saveCompareList(compareList);
      renderCatalog(propertiesCache, compareList);
      updateCompareStatusUI(compareList.length, "");
      return;
    }

    if (compareList.length >= MAX_COMPARE_ITEMS) {
      const msg = `Превышен лимит! Для сравнения можно выбрать не более ${MAX_COMPARE_ITEMS} объектов.`;
      updateCompareStatusUI(compareList.length, msg);
      return;
    }

    const propertyObj = propertiesCache.find((item) => String(item.id) === propertyId);
    if (!propertyObj) return;

    compareList.push(propertyObj);
    saveCompareList(compareList);
    renderCatalog(propertiesCache, compareList);
    updateCompareStatusUI(compareList.length, "");
  });
}

// ==========================================
// 2. ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ ЗАЯВКИ (GET + POST)
// ==========================================
async function initCheckoutPage() {
  const form = document.querySelector("#mortgage-form");
  const listContainer = document.querySelector("#applications-container");
  if (!form && !listContainer) return;

  setLoaderVisible("#checkout-loader", true);
  showErrorBanner("#checkout-error", "");

  try {
    // Параллельная загрузка списка объектов для select и списка заявок с сервера
    const [properties, requests] = await Promise.all([
      fetchProperties(),
      fetchMortgageRequests()
    ]);

    propertiesCache = properties;
    populatePropertySelect(properties);
    renderMortgageRequests(requests);
  } catch (error) {
    console.error(error);
    showErrorBanner(
      "#checkout-error",
      `Ошибка связи с сервером при загрузке данных: ${error.message}`
    );
  } finally {
    setLoaderVisible("#checkout-loader", false);
  }

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const successBanner = document.querySelector("#form-success");
    if (successBanner) successBanner.hidden = true;
    showErrorBanner("#checkout-error", "");

    const propertySelect = form.querySelector("#property");
    const selectedOptionText =
      propertySelect.options[propertySelect.selectedIndex]?.text || propertySelect.value;

    const newRequestPayload = {
      fullName: form.querySelector("#full-name").value.trim(),
      email: form.querySelector("#email").value.trim(),
      phone: form.querySelector("#phone").value.trim(),
      passport: form.querySelector("#passport").value.trim(),
      propertyId: Number(propertySelect.value) || propertySelect.value,
      propertyLabel: selectedOptionText,
      downPayment: Number(form.querySelector("#down-payment").value),
      loanTerm: Number(form.querySelector("#term").value),
      monthlyIncome: Number(form.querySelector("#income").value),
      comment: form.querySelector("#comment").value.trim(),
      status: "На рассмотрении",
      createdAt: new Date().toLocaleString("ru-RU")
    };

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправка заявки...";
      }
      setLoaderVisible("#checkout-loader", true);

      // Отправка POST-запроса на сервер
      const createdRequest = await createMortgageRequest(newRequestPayload);

      // Повторный GET-запрос для синхронизации списка заявок с сервером
      const updatedRequests = await fetchMortgageRequests();
      renderMortgageRequests(updatedRequests);
      form.reset();

      if (successBanner) {
        successBanner.textContent = `Заявка №${createdRequest.id} успешно отправлена на сервер и сохранена в базе данных!`;
        successBanner.hidden = false;
      }
    } catch (error) {
      console.error(error);
      showErrorBanner(
        "#checkout-error",
        `Ошибка при отправке заявки на сервер: ${error.message}`
      );
    } finally {
      setLoaderVisible("#checkout-loader", false);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить заявку на ипотеку";
      }
    }
  });
}

// ==========================================
// 3. ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ СРАВНЕНИЯ
// ==========================================
function initComparePage() {
  const wrapper = document.querySelector("#compare-table-wrapper");
  if (!wrapper) return;

  renderCompareTable(compareList);

  wrapper.addEventListener("click", (event) => {
    const removeBtn = event.target.closest('button[data-action="remove-compare"]');
    if (!removeBtn) return;

    const id = String(removeBtn.dataset.id);
    compareList = compareList.filter((item) => String(item.id) !== id);
    saveCompareList(compareList);
    renderCompareTable(compareList);
  });
}

// Запуск инициализации при загрузке модуля
initCatalogPage();
initCheckoutPage();
initComparePage();
