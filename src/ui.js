// Модуль управления пользовательским интерфейсом (DOM, лоадеры, ошибки)

export const MAX_COMPARE_ITEMS = 4;

/**
 * Класс карточки объекта недвижимости
 */
export class PropertyCard {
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
    return Number(this.price).toLocaleString("ru-RU") + " ₽";
  }

  render(isCompared = false) {
    const article = document.createElement("article");
    article.className = "card";
    article.dataset.id = this.id;

    const mediaDiv = document.createElement("div");
    mediaDiv.className = "card__media";

    const img = document.createElement("img");
    img.className = "card__image";
    img.src = `/images/${this.id}.jpg`;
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

/**
 * Показ/скрытие индикатора загрузки
 */
export function setLoaderVisible(selector, isVisible) {
  const loader = document.querySelector(selector);
  if (!loader) return;
  loader.hidden = !isVisible;
}

/**
 * Вывод или скрытие сообщения об ошибке сети/сервера
 */
export function showErrorBanner(selector, message = "") {
  const banner = document.querySelector(selector);
  if (!banner) return;

  if (message) {
    banner.textContent = message;
    banner.hidden = false;
  } else {
    banner.textContent = "";
    banner.hidden = true;
  }
}

/**
 * Обновление счётчика сравнения и предупреждения о лимите 4 объектов
 */
export function updateCompareStatusUI(compareCount, warningMessage = "") {
  const statusEl = document.querySelector("#compare-status");
  if (statusEl) {
    statusEl.textContent = `В сравнении выбрано объектов: ${compareCount} из ${MAX_COMPARE_ITEMS}.`;
  }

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
}

/**
 * Отрисовка карточек каталога недвижимости
 */
export function renderCatalog(properties, compareList) {
  const container = document.querySelector("#catalog-container");
  if (!container) return;

  container.replaceChildren();

  if (properties.length === 0) {
    const emptyText = document.createElement("p");
    emptyText.className = "card__text";
    emptyText.textContent = "Объекты недвижимости не найдены.";
    container.append(emptyText);
    return;
  }

  const comparedIds = new Set(compareList.map((item) => String(item.id)));

  properties.forEach((dataItem) => {
    const card = new PropertyCard(dataItem);
    const cardNode = card.render(comparedIds.has(String(dataItem.id)));
    container.append(cardNode);
  });

  updateCompareStatusUI(compareList.length);
}

/**
 * Заполнение выпадающего списка объектов в форме заявки из данных сервера
 */
export function populatePropertySelect(properties) {
  const select = document.querySelector("#property");
  if (!select || properties.length === 0) return;

  const currentVal = select.value;
  select.replaceChildren();

  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = "Выберите объект недвижимости";
  select.append(placeholderOption);

  properties.forEach((prop) => {
    const opt = document.createElement("option");
    opt.value = prop.id;
    opt.textContent = `${prop.type} ${prop.name} — ${Number(prop.price).toLocaleString("ru-RU")} ₽`;
    select.append(opt);
  });

  if (currentVal) {
    select.value = currentVal;
  }
}

/**
 * Отрисовка списка заявок на рассмотрении (checkout.html)
 */
export function renderMortgageRequests(requests) {
  const listContainer = document.querySelector("#applications-container");
  if (!listContainer) return;

  listContainer.replaceChildren();

  if (requests.length === 0) {
    const emptyText = document.createElement("p");
    emptyText.className = "card__text";
    emptyText.textContent = "Пока нет отправленных заявок на рассмотрении.";
    listContainer.append(emptyText);
    return;
  }

  // Отображаем свежие заявки сверху
  const sortedRequests = [...requests].reverse();

  sortedRequests.forEach((req) => {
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
    badge.textContent = req.status || "На рассмотрении";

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
}

/**
 * Отрисовка сравнительной таблицы на странице collection.html
 */
export function renderCompareTable(compareList) {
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
    { label: "Цена", getValue: (item) => `${Number(item.price).toLocaleString("ru-RU")} ₽` }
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

  const minPriceObj = compareList.reduce(
    (min, cur) => (Number(cur.price) < Number(min.price) ? cur : min),
    compareList[0]
  );
  const tfoot = document.createElement("tfoot");
  const footTr = document.createElement("tr");

  const footTh = document.createElement("th");
  footTh.className = "compare-table__cell compare-table__cell--foot";
  footTh.scope = "row";
  footTh.textContent = "Самая низкая цена";

  const footTd = document.createElement("td");
  footTd.className = "compare-table__cell compare-table__cell--foot";
  footTd.colSpan = compareList.length;
  footTd.textContent = `${minPriceObj.type} ${minPriceObj.name || minPriceObj.address} — ${Number(minPriceObj.price).toLocaleString("ru-RU")} ₽`;

  footTr.append(footTh, footTd);
  tfoot.append(footTr);
  table.append(tfoot);

  wrapper.append(table);
}
