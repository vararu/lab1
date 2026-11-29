// Модуль сетевых запросов (Fetch API + async/await)
const API_BASE_URL = "http://localhost:3000";

/**
 * GET-запрос: получение списка объектов недвижимости с сервера
 * @returns {Promise<Array>}
 */
export async function fetchProperties() {
  const response = await fetch(`${API_BASE_URL}/properties`);

  if (!response.ok) {
    throw new Error(`Ошибка сервера при загрузке каталога (HTTP ${response.status})`);
  }

  return await response.json();
}

/**
 * GET-запрос: получение списка ипотечных заявок с сервера
 * @returns {Promise<Array>}
 */
export async function fetchMortgageRequests() {
  const response = await fetch(`${API_BASE_URL}/requests`);

  if (!response.ok) {
    throw new Error(`Ошибка сервера при загрузке заявок (HTTP ${response.status})`);
  }

  return await response.json();
}

/**
 * POST-запрос: отправка новой заявки на ипотечную консультацию на сервер
 * @param {Object} requestData
 * @returns {Promise<Object>}
 */
export async function createMortgageRequest(requestData) {
  const response = await fetch(`${API_BASE_URL}/requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(requestData)
  });

  if (!response.ok) {
    throw new Error(`Не удалось отправить заявку (HTTP ${response.status})`);
  }

  return await response.json();
}
