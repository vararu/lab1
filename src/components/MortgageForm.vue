<script setup>
import { reactive, computed, ref, watch } from "vue";

const props = defineProps({
  selectedProperty: {
    type: Object,
    default: null
  }
});

const form = reactive({
  clientName: "",
  phone: "",
  propertyTitle: "",
  propertyPrice: 8400000,
  downPayment: 2000000,
  termYears: 15,
  interestRate: 12.5
});

const errors = reactive({
  clientName: "",
  phone: "",
  propertyPrice: "",
  downPayment: "",
  termYears: "",
  interestRate: ""
});

const submittedData = ref(null);

watch(
  () => props.selectedProperty,
  (newProp) => {
    if (newProp) {
      form.propertyTitle = `${newProp.title} (${newProp.address})`;
      form.propertyPrice = newProp.price;
      form.downPayment = Math.round(newProp.price * 0.2);
      submittedData.value = null;
    }
  },
  { immediate: true }
);

const loanAmount = computed(() => {
  const price = Number(form.propertyPrice) || 0;
  const down = Number(form.downPayment) || 0;
  return Math.max(0, price - down);
});

const monthlyPayment = computed(() => {
  const principal = loanAmount.value;
  const years = Number(form.termYears) || 0;
  const annualRate = Number(form.interestRate) || 0;

  if (principal <= 0 || years <= 0) return 0;

  const months = years * 12;
  if (annualRate <= 0) {
    return Math.round(principal / months);
  }

  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  const payment = (principal * (monthlyRate * factor)) / (factor - 1);
  return Math.round(payment);
});

const totalOverpayment = computed(() => {
  const years = Number(form.termYears) || 0;
  if (loanAmount.value <= 0 || years <= 0) return 0;
  const totalPaid = monthlyPayment.value * years * 12;
  return Math.max(0, totalPaid - loanAmount.value);
});

const validateForm = () => {
  let isValid = true;

  errors.clientName = "";
  errors.phone = "";
  errors.propertyPrice = "";
  errors.downPayment = "";
  errors.termYears = "";
  errors.interestRate = "";

  if (!form.clientName || form.clientName.length < 2) {
    errors.clientName = "Укажите имя (минимум 2 символа).";
    isValid = false;
  }

  const digitsCount = (form.phone.match(/\d/g) || []).length;
  if (!form.phone || digitsCount < 10) {
    errors.phone = "Укажите корректный номер телефона (минимум 10 цифр).";
    isValid = false;
  }

  if (!form.propertyPrice || form.propertyPrice < 500000) {
    errors.propertyPrice = "Стоимость объекта должна быть не менее 500 000 ₽.";
    isValid = false;
  }

  if (form.downPayment === "" || form.downPayment < 0) {
    errors.downPayment = "Первоначальный взнос не может быть отрицательным.";
    isValid = false;
  } else if (form.downPayment >= form.propertyPrice) {
    errors.downPayment = "Первоначальный взнос должен быть меньше стоимости объекта.";
    isValid = false;
  }

  if (!form.termYears || form.termYears < 1 || form.termYears > 30) {
    errors.termYears = "Срок кредита должен быть от 1 до 30 лет.";
    isValid = false;
  }

  if (form.interestRate === "" || form.interestRate < 0.1 || form.interestRate > 40) {
    errors.interestRate = "Процентная ставка должна быть от 0.1% до 40%.";
    isValid = false;
  }

  return isValid;
};

const onSubmit = () => {
  if (!validateForm()) {
    submittedData.value = null;
    return;
  }

  submittedData.value = {
    clientName: form.clientName,
    phone: form.phone,
    propertyTitle: form.propertyTitle || "Объект по заданным параметрам",
    propertyPrice: form.propertyPrice,
    downPayment: form.downPayment,
    loanAmount: loanAmount.value,
    termYears: form.termYears,
    interestRate: form.interestRate,
    monthlyPayment: monthlyPayment.value
  };
};
</script>

<template>
  <div class="mortgage-box">
    <div v-if="selectedProperty" class="mortgage-box__banner">
      Выбран объект из каталога:
      <strong>{{ selectedProperty.title }}</strong>
      ({{ selectedProperty.address }} — {{ selectedProperty.price.toLocaleString("ru-RU") }} ₽)
    </div>

    <div class="mortgage-box__layout">
      <form class="mortgage-form" novalidate @submit.prevent="onSubmit">
        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="client-name">Ваше имя *</label>
            <input
              id="client-name"
              v-model.trim="form.clientName"
              type="text"
              class="mortgage-form__input"
              placeholder="Иван Петров"
            />
            <span v-if="errors.clientName" class="mortgage-form__error">
              {{ errors.clientName }}
            </span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="client-phone">Телефон *</label>
            <input
              id="client-phone"
              v-model.trim="form.phone"
              type="tel"
              class="mortgage-form__input"
              placeholder="+7 (999) 123-45-67"
            />
            <span v-if="errors.phone" class="mortgage-form__error">
              {{ errors.phone }}
            </span>
          </div>
        </div>

        <div class="mortgage-form__field">
          <label class="mortgage-form__label" for="selected-object">Выбранный объект недвижимости</label>
          <input
            id="selected-object"
            v-model.trim="form.propertyTitle"
            type="text"
            class="mortgage-form__input"
            placeholder="Выберите объект в каталоге кнопкой «В ипотеку» или введите название"
          />
        </div>

        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="property-price">Стоимость недвижимости (₽) *</label>
            <input
              id="property-price"
              v-model.number="form.propertyPrice"
              type="number"
              min="500000"
              step="100000"
              class="mortgage-form__input"
            />
            <span v-if="errors.propertyPrice" class="mortgage-form__error">
              {{ errors.propertyPrice }}
            </span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="down-payment">Первоначальный взнос (₽) *</label>
            <input
              id="down-payment"
              v-model.number="form.downPayment"
              type="number"
              min="0"
              step="50000"
              class="mortgage-form__input"
            />
            <span v-if="errors.downPayment" class="mortgage-form__error">
              {{ errors.downPayment }}
            </span>
          </div>
        </div>

        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="term-years">Срок кредита (лет) *</label>
            <input
              id="term-years"
              v-model.number="form.termYears"
              type="number"
              min="1"
              max="30"
              class="mortgage-form__input"
            />
            <span v-if="errors.termYears" class="mortgage-form__error">
              {{ errors.termYears }}
            </span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="interest-rate">Ставка (% годовых) *</label>
            <input
              id="interest-rate"
              v-model.number="form.interestRate"
              type="number"
              min="0.1"
              max="40"
              step="0.1"
              class="mortgage-form__input"
            />
            <span v-if="errors.interestRate" class="mortgage-form__error">
              {{ errors.interestRate }}
            </span>
          </div>
        </div>

        <button type="submit" class="mortgage-form__submit">
          Отправить заявку на ипотеку
        </button>
      </form>

      <aside class="mortgage-summary" aria-label="Предварительный расчёт ипотеки">
        <h3 class="mortgage-summary__title">Расчёт параметров кредита</h3>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Ежемесячный платёж</span>
          <strong class="mortgage-summary__payment">
            {{ monthlyPayment.toLocaleString("ru-RU") }} ₽ / мес.
          </strong>
        </div>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Сумма кредита</span>
          <strong>{{ loanAmount.toLocaleString("ru-RU") }} ₽</strong>
        </div>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Переплата за весь срок</span>
          <strong>{{ totalOverpayment.toLocaleString("ru-RU") }} ₽</strong>
        </div>

        <div v-if="submittedData" class="mortgage-summary__success">
          <p class="mortgage-summary__success-title">✓ Заявка успешно сформирована</p>
          <p>
            Клиент: <strong>{{ submittedData.clientName }}</strong> ({{ submittedData.phone }})
          </p>
          <p>Объект: {{ submittedData.propertyTitle }}</p>
          <p>
            Платёж: <strong>{{ submittedData.monthlyPayment.toLocaleString("ru-RU") }} ₽/мес.</strong>
            на {{ submittedData.termYears }} лет под {{ submittedData.interestRate }}%.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.mortgage-box {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-md;
  display: grid;
  gap: $space-md;

  @media (min-width: $bp-tablet) {
    padding: $space-lg;
  }

  &__banner {
    padding: $space-sm $space-md;
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: $radius-sm;
    color: $color-primary-dark;
    font-size: 0.95rem;
  }

  &__layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-lg;

    @media (min-width: $bp-desktop) {
      grid-template-columns: 1.5fr 1fr;
      align-items: start;
    }
  }
}

.mortgage-form {
  display: grid;
  gap: $space-md;

  &__row {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-md;

    @media (min-width: $bp-tablet) {
      grid-template-columns: 1fr 1fr;
    }
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;
  }

  &__label {
    font-size: 0.9rem;
    font-weight: 600;
    color: $color-text;
  }

  &__input {
    width: 100%;
    padding: $space-sm $space-md;
    border: 1px solid $color-border;
    border-radius: $radius-sm;
    background-color: $color-surface;
    color: $color-text;
    font-size: 0.95rem;
    font-family: inherit;
    transition: border-color $transition-fast, box-shadow $transition-fast;

    &:focus {
      outline: none;
      border-color: $color-primary;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }
  }

  &__error {
    color: #dc2626;
    font-size: 0.84rem;
    font-weight: 500;
  }

  &__submit {
    padding: $space-md $space-lg;
    border: none;
    border-radius: $radius-sm;
    background-color: $color-primary;
    color: #fff;
    font-size: 1rem;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background-color $transition-fast;

    &:hover {
      background-color: $color-primary-dark;
    }
  }
}

.mortgage-summary {
  background-color: $color-bg;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  padding: $space-md;
  display: grid;
  gap: $space-md;

  &__title {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: $color-text;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-bottom: $space-sm;
    border-bottom: 1px solid $color-border;
  }

  &__label {
    font-size: 0.85rem;
    color: $color-text-muted;
  }

  &__payment {
    font-size: 1.45rem;
    color: $color-primary;
  }

  &__success {
    background-color: #dcfce7;
    border: 1px solid #86efac;
    border-radius: $radius-sm;
    padding: $space-md;
    color: #14532d;
    font-size: 0.9rem;
    display: grid;
    gap: $space-xs;

    p {
      margin: 0;
    }
  }

  &__success-title {
    font-weight: 700;
    font-size: 0.98rem;
  }
}
</style>