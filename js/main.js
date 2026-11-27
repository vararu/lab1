"use strict";

// Ключи для Web Storage (localStorage)
const STORAGE_KEYS = {
  COMPARE: "realty_compare_list",
  REQUESTS: "realty_mortgage_requests"
};

const MAX_COMPARE_ITEMS = 4;

const propertiesData = [
  { id: 1, type: "Квартира", name: "«Солнечная»", area: 58, floor: "5 из 12", rooms: 2, price: 8400000, address: "ул. Солнечная, д. 12" },
  { id: 2, type: "Квартира", name: "«Речной берег»", area: 42, floor: "9 из 16", rooms: 1, price: 6200000, address: "наб. Речная, д. 5" },
  { id: 3, type: "Квартира", name: "«Зелёный квартал»", area: 76, floor: "3 из 10", rooms: 3, price: 10900000, address: "ул. Зелёная, д. 8" },
  { id: 4, type: "Дом", name: "«Лесной»", area: 120, floor: "2 этажа", rooms: 4, price: 15000000, address: "пос. Лесной, д. 1" },
  { id: 5, type: "Квартира", name: "«Центральная»", area: 65, floor: "7 из 14", rooms: 2, price: 9500000, address: "ул. Центральная, д. 22" },
  { id: 6, type: "Квартира", name: "«Молодёжная»", area: 33, floor: "2 из 9", rooms: 1, price: 4500000, address: "ул. Молодежная, д. 14" },
  { id: 7, type: "Дом", name: "«Ромашка»", area: 200, floor: "3 этажа", rooms: 5, price: 25000000, address: "Коттеджный пос. Ромашка" },
  { id: 8, type: "Квартира", name: "«Ленинский»", area: 85, floor: "12 из 18", rooms: 3, price: 12000000, address: "Ленинский пр-т, д. 100" },
  { id: 9, type: "Квартира", name: "«Садовая»", area: 48, floor: "4 из 10", rooms: 2, price: 7000000, address: "ул. Садовая, д. 3" },
  { id: 10, type: "Квартира", name: "«Парковая»", area: 92, floor: "10 из 16", rooms: 3, price: 13500000, address: "ул. Парковая, д. 7" },
  { id: 11, type: "Дом", name: "«Ольгино»", area: 150, floor: "2 этажа", rooms: 4, price: 18500000, address: "дер. Ольгино, д. 9" },
  { id: 12, type: "Квартира", name: "«Строителей»", area: 54, floor: "1 из 5", rooms: 2, price: 8000000, address: "ул. Строителей, д. 15" },
  { id: 13, type: "Квартира", name: "«Космонавтов»", area: 61, floor: "8 из 12", rooms: 2, price: 9100000, address: "ул. Космонавтов, д. 4" },
  { id: 14, type: "Квартира", name: "«Северная»", area: 38, floor: "6 из 9", rooms: 1, price: 5500000, address: "ул. Северная, д. 11" },
  { id: 15, type: "Дом", name: "«Солнечный берег»", area: 180, floor: "2 этажа", rooms: 5, price: 21000000, address: "пос. Солнечный, д. 2" }
];

// 1. РАБОТА С LOCALSTORAGE (СЕРИАЛИЗАЦИЯ)

const loadFromStorage = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Ошибка чтения ${key} из localStorage:`, error);
    return fallback;
  }
};

const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Ошибка записи ${key} в localStorage:`, error);
  }
};

// Инициализация состояния из localStorage при загрузке скрипта
let compareList = loadFromStorage(STORAGE_KEYS.COMPARE, []);
let mortgageRequests = loadFromStorage(STORAGE_KEYS.REQUESTS, []);

// 2. МОДЕЛЬ КАРТОЧКИ И РЕНДЕРИНГ КАТАЛОГА

class Property {
  constructor(data) {
    this.id = data.id;
    this.type = data.type;
    this.name = data.name || "";
    this.area = data.area;
    this.floor = data.floor;
    this.rooms = data.rooms || 1;
    this.price = data.price;
    this.address = data.address;
  }

  getFormattedPrice() {
    return this.price.toLocaleString("ru-RU") + " ₽";
  }

  render(isCompared = false) {
    const article = document.createElement("article");
    article.className = "card";
    article.dataset.id = this.id;

    const mediaDiv = document.createElement("div");
    mediaDiv.className = "card__media";

    const img = document.createElement("img");
    img.className = "card__image";
    img.src = `images/${this.id}.jpg`;
    img.alt = `Фото объекта: ${this.type} по адресу ${this.address}`;
    mediaDiv.append(img);

    const priceTag = document.createElement("span");
    priceTag.className = "price-tag";

    const priceTagValue = document.createElement("span");
    priceTagValue.className = "price-tag__value";
    priceTagValue.textContent = this.getFormattedPrice();

    priceTag.append(priceTagValue);
    mediaDiv.append(priceTag);

    const title = document.createElement("h3");
    title.className = "card__title";
    title.textContent = `${this.type} ${this.name} — ${this.address}`;

    const list = document.createElement("ul");
    list.className = "card__list";

    const areaLi = document.createElement("li");
    areaLi.textContent = `Площадь: ${this.area} м²`;

    const floorLi = document.createElement("li");
    floorLi.textContent = `Этаж: ${this.floor}`;

    list.append(areaLi, floorLi);

    // Кнопка "Сравнить" с data-id для делегирования событий
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "card__actions";

    const compareBtn = document.createElement("button");
    compareBtn.type = "button";
    compareBtn.dataset.action = "compare";
    compareBtn.dataset.id = this.id;
    compareBtn.className = isCompared
      ? "button card__compare-btn card__compare-btn--active"
      : "button button--secondary card__compare-btn";
    compareBtn.textContent = isCompared ? "В сравнении ✓" : "Сравнить";

    actionsDiv.append(compareBtn);
    article.append(mediaDiv, title, list, actionsDiv);

    return article;
  }
}

const updateCompareStatusUI = (warningMessage = "") => {
  const statusEl = document.querySelector("#compare-status");
  if (!statusEl) return;

  statusEl.textContent = `В сравнении выбрано объектов: ${compareList.length} из ${MAX_COMPARE_ITEMS}.`;

  const warningEl = document.querySelector("#compare-warning");
  if (warningEl) {
    if (warningMessage) {
      warningEl.textContent = warningMessage;
      warningEl.hidden = false;
    } else {
      warningEl.textContent = "";
      warningEl.hidden = true;
    }
  }
};

const renderCatalog = () => {
  const container = document.querySelector("#catalog-container");
  if (!container) return;

  // Очистка контейнера перед перерисовкой (избегаем дублирования)
  container.replaceChildren();

  const comparedIds = new Set(compareList.map((item) => item.id));

  propertiesData.forEach((dataItem) => {
    const propertyInstance = new Property(dataItem);
    const cardNode = propertyInstance.render(comparedIds.has(dataItem.id));
    container.append(cardNode);
  });

  updateCompareStatusUI();
};

// 3. ДЕЛЕГИРОВАНИЕ СОБЫТИЙ В КАТАЛОГЕ

const initCatalogDelegation = () => {
  const container = document.querySelector("#catalog-container");
  if (!container) return;

  // Один обработчик на родительском контейнере вместо навешивания на каждую кнопку
  container.addEventListener("click", (event) => {
    const compareBtn = event.target.closest('button[data-action="compare"]');
    if (!compareBtn) return;

    const propertyId = Number(compareBtn.dataset.id);
    const existingIndex = compareList.findIndex((item) => item.id === propertyId);

    if (existingIndex !== -1) {
      // Если объект уже в сравнении — убираем его
      compareList.splice(existingIndex, 1);
      saveToStorage(STORAGE_KEYS.COMPARE, compareList);
      renderCatalog();
      updateCompareStatusUI("");
      return;
    }

    // Проверка лимита в 4 объекта 
    if (compareList.length >= MAX_COMPARE_ITEMS) {
      const msg = `Превышен лимит! Для сравнения можно выбрать не более ${MAX_COMPARE_ITEMS} объектов. Удалите один из выбранных объектов, чтобы добавить новый.`;
      updateCompareStatusUI(msg);
      return;
    }

    const propertyObj = propertiesData.find((item) => item.id === propertyId);
    if (!propertyObj) return;

    compareList.push(propertyObj);
    saveToStorage(STORAGE_KEYS.COMPARE, compareList);
    renderCatalog();
    updateCompareStatusUI("");
  });
};

// 4. ФОРМА ЗАЯВКИ НА ИПОТЕКУ 

const renderMortgageRequests = () => {
  const listContainer = document.querySelector("#applications-container");
  if (!listContainer) return;

  listContainer.replaceChildren();

  if (mortgageRequests.length === 0) {
    const emptyText = document.createElement("p");
    emptyText.className = "card__text";
    emptyText.textContent = "Пока нет отправленных заявок на рассмотрении.";
    listContainer.append(emptyText);
    return;
  }

  mortgageRequests.forEach((req) => {
    const card = document.createElement("article");
    card.className = "card request-card";
    card.dataset.id = req.id;

    const header = document.createElement("div");
    header.className = "request-card__header";

    const title = document.createElement("h3");
    title.className = "card__title";
    title.textContent = `Заявка №${req.id} — ${req.propertyLabel}`;

    const badge = document.createElement("span");
    badge.className = "request-card__status";
    badge.textContent = req.status;

    header.append(title, badge);

    const details = document.createElement("ul");
    details.className = "card__list";

    const items = [
      `Заявитель: ${req.fullName}`,
      `Телефон: ${req.phone} | Email: ${req.email}`,
      `Первоначальный взнос: ${Number(req.downPayment).toLocaleString("ru-RU")} ₽`,
      `Срок кредита: ${req.loanTerm} лет | Доход: ${Number(req.monthlyIncome).toLocaleString("ru-RU")} ₽/мес.`,
      `Дата создания: ${req.createdAt}`
    ];

    if (req.comment) {
      items.push(`Комментарий: ${req.comment}`);
    }

    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      details.append(li);
    });

    card.append(header, details);
    listContainer.append(card);
  });
};

const initMortgageForm = () => {
  const form = document.querySelector("#mortgage-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    // Отмена стандартной перезагрузки страницы
    event.preventDefault();

    const propertySelect = form.querySelector("#property");
    const selectedOptionText =
      propertySelect.options[propertySelect.selectedIndex]?.text || propertySelect.value;

    const newRequest = {
      id: Date.now().toString().slice(-6),
      fullName: form.querySelector("#full-name").value.trim(),
      email: form.querySelector("#email").value.trim(),
      phone: form.querySelector("#phone").value.trim(),
      passport: form.querySelector("#passport").value.trim(),
      propertyId: propertySelect.value,
      propertyLabel: selectedOptionText,
      downPayment: Number(form.querySelector("#down-payment").value),
      loanTerm: Number(form.querySelector("#term").value),
      monthlyIncome: Number(form.querySelector("#income").value),
      comment: form.querySelector("#comment").value.trim(),
      status: "На рассмотрении",
      createdAt: new Date().toLocaleString("ru-RU")
    };

    // Добавление в массив "Заявки на рассмотрении" и сохранение в localStorage
    mortgageRequests.unshift(newRequest);
    saveToStorage(STORAGE_KEYS.REQUESTS, mortgageRequests);

    // Немедленная перерисовка списка заявок без перезагрузки страницы
    renderMortgageRequests();
    form.reset();

    const successBanner = document.querySelector("#form-success");
    if (successBanner) {
      successBanner.textContent = `Заявка №${newRequest.id} успешно сформирована и сохранена в список «Заявки на рассмотрении»!`;
      successBanner.hidden = false;
    }
  });
};

// 5. СТРАНИЦА СРАВНЕНИЯ (COLLECTION.HTML)

const renderComparePage = () => {
  const wrapper = document.querySelector("#compare-table-wrapper");
  if (!wrapper) return;

  wrapper.replaceChildren();

  if (compareList.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "Список сравнения пуст. Перейдите в каталог и нажмите «Сравнить» на интересующих объектах (до 4 штук).";
    wrapper.append(emptyMsg);
    return;
  }

  const table = document.createElement("table");
  table.className = "compare-table";

  const caption = document.createElement("caption");
  caption.className = "compare-table__caption";
  caption.textContent = `Сравнение выбранных объектов (${compareList.length} из ${MAX_COMPARE_ITEMS})`;
  table.append(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");

  const cornerTh = document.createElement("th");
  cornerTh.className = "compare-table__cell compare-table__cell--head";
  cornerTh.scope = "col";
  cornerTh.textContent = "Характеристика";
  headRow.append(cornerTh);

  compareList.forEach((item) => {
    const th = document.createElement("th");
    th.className = "compare-table__cell compare-table__cell--head";
    th.scope = "col";
    th.textContent = `${item.type} ${item.name || item.address}`;
    headRow.append(th);
  });

  thead.append(headRow);
  table.append(thead);

  const tbody = document.createElement("tbody");
  const rowsConfig = [
    { label: "Адрес", getValue: (item) => item.address },
    { label: "Площадь", getValue: (item) => `${item.area} м²` },
    { label: "Этаж", getValue: (item) => String(item.floor) },
    { label: "Комнаты", getValue: (item) => String(item.rooms || "—") },
    { label: "Цена", getValue: (item) => `${item.price.toLocaleString("ru-RU")} ₽` }
  ];

  rowsConfig.forEach((rowInfo) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.className = "compare-table__cell compare-table__cell--head";
    th.scope = "row";
    th.textContent = rowInfo.label;
    tr.append(th);

    compareList.forEach((item) => {
      const td = document.createElement("td");
      td.className = "compare-table__cell";
      td.textContent = rowInfo.getValue(item);
      tr.append(td);
    });

    tbody.append(tr);
  });

  // Строка с кнопкой удаления из сравнения
  const actionTr = document.createElement("tr");
  const actionTh = document.createElement("th");
  actionTh.className = "compare-table__cell compare-table__cell--head";
  actionTh.scope = "row";
  actionTh.textContent = "Действие";
  actionTr.append(actionTh);

  compareList.forEach((item) => {
    const td = document.createElement("td");
    td.className = "compare-table__cell";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "button button--secondary";
    removeBtn.dataset.action = "remove-compare";
    removeBtn.dataset.id = item.id;
    removeBtn.textContent = "Убрать";

    td.append(removeBtn);
    actionTr.append(td);
  });

  tbody.append(actionTr);
  table.append(tbody);

  // Итоговая строка с минимальной ценой
  const minPriceObj = compareList.reduce((min, cur) => (cur.price < min.price ? cur : min), compareList[0]);
  const tfoot = document.createElement("tfoot");
  const footTr = document.createElement("tr");

  const footTh = document.createElement("th");
  footTh.className = "compare-table__cell compare-table__cell--foot";
  footTh.scope = "row";
  footTh.textContent = "Самая низкая цена";

  const footTd = document.createElement("td");
  footTd.className = "compare-table__cell compare-table__cell--foot";
  footTd.colSpan = compareList.length;
  footTd.textContent = `${minPriceObj.type} ${minPriceObj.name || minPriceObj.address} — ${minPriceObj.price.toLocaleString("ru-RU")} ₽`;

  footTr.append(footTh, footTd);
  tfoot.append(footTr);
  table.append(tfoot);

  wrapper.append(table);
};

const initComparePageDelegation = () => {
  const wrapper = document.querySelector("#compare-table-wrapper");
  if (!wrapper) return;

  wrapper.addEventListener("click", (event) => {
    const removeBtn = event.target.closest('button[data-action="remove-compare"]');
    if (!removeBtn) return;

    const id = Number(removeBtn.dataset.id);
    compareList = compareList.filter((item) => item.id !== id);
    saveToStorage(STORAGE_KEYS.COMPARE, compareList);
    renderComparePage();
  });
};

renderCatalog();
initCatalogDelegation();

renderMortgageRequests();
initMortgageForm();

renderComparePage();
initComparePageDelegation();