<script setup>
import { reactive, computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useCompareStore } from "@/stores/collection";

const router = useRouter();
const compareStore = useCompareStore();
const { selectedMortgageProperty, submittedApplications } = storeToRefs(compareStore);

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

const redirectAfterSubmit = ref(true);

watch(
  selectedMortgageProperty,
  (newProp) => {
    if (newProp) {
      form.propertyTitle = `${newProp.title} (${newProp.address})`;
      form.propertyPrice = newProp.price;
      form.downPayment = Math.round(newProp.price * 0.2);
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
  return Math.round((principal * (monthlyRate * factor)) / (factor - 1));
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

  if (!form.clientName || form.clientName.trim().length < 2) {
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
  if (!validateForm()) return;

  compareStore.submitApplication({
    clientName: form.clientName.trim(),
    phone: form.phone.trim(),
    propertyTitle: form.propertyTitle || "Объект по заданным параметрам",
    propertyPrice: Number(form.propertyPrice),
    downPayment: Number(form.downPayment),
    loanAmount: loanAmount.value,
    termYears: Number(form.termYears),
    interestRate: Number(form.interestRate),
    monthlyPayment: monthlyPayment.value
  });

  if (redirectAfterSubmit.value) {
    router.push({ name: "home", query: { submitted: "1" } });
  }
};
</script>

<template>
  <div class="mortgage-box">
    <div v-if="selectedMortgageProperty" class="mortgage-box__banner">
      Выбран объект из каталога:
      <strong>{{ selectedMortgageProperty.title }}</strong>
      ({{ selectedMortgageProperty.address }} — {{ selectedMortgageProperty.price.toLocaleString("ru-RU") }} ₽)
    </div>

    <div class="mortgage-box__grid">
      <form class="mortgage-form" novalidate @submit.prevent="onSubmit">
        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="client-name">Ваше имя</label>
            <input
              id="client-name"
              v-model="form.clientName"
              type="text"
              class="mortgage-form__input"
              placeholder="Иван Иванов"
            />
            <span v-if="errors.clientName" class="mortgage-form__error">{{ errors.clientName }}</span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="client-phone">Телефон</label>
            <input
              id="client-phone"
              v-model="form.phone"
              type="tel"
              class="mortgage-form__input"
              placeholder="+7 (999) 123-45-67"
            />
            <span v-if="errors.phone" class="mortgage-form__error">{{ errors.phone }}</span>
          </div>
        </div>

        <div class="mortgage-form__field">
          <label class="mortgage-form__label" for="property-title">Объект недвижимости</label>
          <input
            id="property-title"
            v-model="form.propertyTitle"
            type="text"
            class="mortgage-form__input"
            placeholder="Например, Квартира «Солнечная»"
          />
        </div>

        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="property-price">Стоимость объекта (₽)</label>
            <input
              id="property-price"
              v-model.number="form.propertyPrice"
              type="number"
              class="mortgage-form__input"
              step="50000"
            />
            <span v-if="errors.propertyPrice" class="mortgage-form__error">{{ errors.propertyPrice }}</span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="down-payment">Первоначальный взнос (₽)</label>
            <input
              id="down-payment"
              v-model.number="form.downPayment"
              type="number"
              class="mortgage-form__input"
              step="50000"
            />
            <span v-if="errors.downPayment" class="mortgage-form__error">{{ errors.downPayment }}</span>
          </div>
        </div>

        <div class="mortgage-form__row">
          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="term-years">Срок кредита (лет)</label>
            <input
              id="term-years"
              v-model.number="form.termYears"
              type="number"
              class="mortgage-form__input"
              min="1"
              max="30"
            />
            <span v-if="errors.termYears" class="mortgage-form__error">{{ errors.termYears }}</span>
          </div>

          <div class="mortgage-form__field">
            <label class="mortgage-form__label" for="interest-rate">Ставка (% годовых)</label>
            <input
              id="interest-rate"
              v-model.number="form.interestRate"
              type="number"
              class="mortgage-form__input"
              step="0.1"
            />
            <span v-if="errors.interestRate" class="mortgage-form__error">{{ errors.interestRate }}</span>
          </div>
        </div>

        <label class="mortgage-form__checkbox">
          <input v-model="redirectAfterSubmit" type="checkbox" />
          <span>Перейти на главную страницу после отправки заявки</span>
        </label>

        <button type="submit" class="mortgage-form__submit">
          Отправить заявку на ипотеку
        </button>
      </form>

      <aside class="mortgage-summary" aria-label="Предварительный расчёт ипотеки">
        <h3 class="mortgage-summary__title">Расчёт платежа</h3>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Сумма кредита</span>
          <strong>{{ loanAmount.toLocaleString("ru-RU") }} ₽</strong>
        </div>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Ежемесячный платёж</span>
          <strong class="mortgage-summary__payment">{{ monthlyPayment.toLocaleString("ru-RU") }} ₽/мес</strong>
        </div>

        <div class="mortgage-summary__item">
          <span class="mortgage-summary__label">Переплата за весь срок</span>
          <strong>{{ totalOverpayment.toLocaleString("ru-RU") }} ₽</strong>
        </div>

        <div v-if="submittedApplications.length > 0" class="mortgage-summary__history">
          <p class="mortgage-summary__history-title">
            Отправлено заявок: {{ submittedApplications.length }}
          </p>
          <p class="mortgage-summary__history-last">
            Последняя: {{ submittedApplications[0].propertyTitle }} — {{ submittedApplications[0].monthlyPayment.toLocaleString("ru-RU") }} ₽/мес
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

  &__banner {
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1e3a8a;
    padding: $space-sm $space-md;
    border-radius: $radius-sm;
    font-size: 0.95rem;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-lg;

    @media (min-width: $bp-tablet) {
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

  &__checkbox {
    display: inline-flex;
    align-items: center;
    gap: $space-xs;
    font-size: 0.9rem;
    color: $color-text-muted;
    cursor: pointer;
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

  &__history {
    background-color: #dcfce7;
    border: 1px solid #86efac;
    border-radius: $radius-sm;
    padding: $space-sm $space-md;
    color: #14532d;
    font-size: 0.88rem;

    p {
      margin: 0;
    }
  }

  &__history-title {
    font-weight: 700;
  }
}
</style>
