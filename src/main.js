import './style.css'

const SERVICE_CATEGORIES = [
  {
    id: 'brows',
    title: 'Брови',
    items: [
      {
        id: 'brows-1',
        name: 'Коррекция бровей',
        duration: '15–30 мин',
        priceLabel: '2500 ₸',
        minPrice: 2500,
        maxPrice: 2500,
      },
      {
        id: 'brows-2',
        name: 'Выведение формы бровей пинцет + воск',
        duration: '20–40 мин',
        priceLabel: '3000 ₸',
        minPrice: 3000,
        maxPrice: 3000,
      },
      {
        id: 'brows-3',
        name: 'Коррекция + окрашивание бровей',
        duration: '30–45 мин',
        priceLabel: '4500 ₸',
        minPrice: 4500,
        maxPrice: 4500,
      },
      {
        id: 'brows-4',
        name: 'Ламинирование + коррекция бровей',
        duration: '30–40 мин',
        priceLabel: '5000 ₸',
        minPrice: 5000,
        maxPrice: 5000,
      },
      {
        id: 'brows-5',
        name: 'Ламинирование + ботокс бровей (комплекс)',
        duration: '30–50 мин',
        priceLabel: '8000 ₸',
        minPrice: 8000,
        maxPrice: 8000,
      },
    ],
  },
  {
    id: 'lashes',
    title: 'Реснички',
    items: [
      {
        id: 'lashes-1',
        name: 'Ламинирование ресниц без окрашивания',
        duration: '40 мин',
        priceLabel: '5000 ₸',
        minPrice: 5000,
        maxPrice: 5000,
      },
      {
        id: 'lashes-2',
        name: 'Ламинирование + ботокс ресниц (комплекс)',
        duration: '60–80 мин',
        priceLabel: '8500 ₸',
        minPrice: 8500,
        maxPrice: 8500,
      },
      {
        id: 'lashes-3',
        name: 'Снятие наращенных ресниц',
        duration: '15–30 мин',
        priceLabel: '2500–3000 ₸',
        minPrice: 2500,
        maxPrice: 3000,
      },
    ],
  },
]

const TIME_SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

// Генерация дней декабря 2026 года
const DECEMBER_DAYS = Array.from({ length: 31 }, (_, index) => {
  const day = index + 1
  const dateObj = new Date(2026, 11, day)
  const weekday = WEEKDAYS[dateObj.getDay()]
  const paddedDay = String(day).padStart(2, '0')
  return {
    day,
    paddedDay,
    weekday,
    formatted: `${weekday} ${paddedDay}.12`,
  }
})

const state = {
  step: 1, // 1 - услуги, 2 - дата, 3 - время, 4 - контакты, 5 - успех
  openCategories: new Set(),
  selectedServiceIds: new Set(),
  selectedDate: null,
  selectedTime: null,
  clientName: '',
  clientPhone: '',
}

const widgetEl = document.getElementById('booking-widget')

function getSelectedServices() {
  const result = []
  for (const category of SERVICE_CATEGORIES) {
    for (const item of category.items) {
      if (state.selectedServiceIds.has(item.id)) {
        result.push({ ...item, categoryTitle: category.title })
      }
    }
  }
  return result
}

function getSelectedCategoryTitles() {
  return SERVICE_CATEGORIES.filter((cat) =>
    cat.items.some((item) => state.selectedServiceIds.has(item.id))
  ).map((cat) => cat.title)
}

function pluralizeServices(count) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} услуга`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} услуги`
  return `${count} услуг`
}

function formatTotalPrice(services) {
  const minSum = services.reduce((acc, s) => acc + s.minPrice, 0)
  const maxSum = services.reduce((acc, s) => acc + s.maxPrice, 0)
  return minSum === maxSum ? `${minSum} ₸` : `${minSum}–${maxSum} ₸`
}

function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

function renderProgressHeader(pills = []) {
  const segments = [1, 2, 3, 4]
    .map(
      (num) =>
        `<div class="progress-segment ${num <= state.step ? 'active' : ''}"></div>`
    )
    .join('')

  const pillsHtml =
    pills.length > 0
      ? `<div class="booking-pills">${pills
          .map((p) => `<span class="booking-pill">${escapeHtml(p)}</span>`)
          .join('')}</div>`
      : ''

  return `
    <div class="booking-card-header">
      <div class="booking-step-label">Шаг ${state.step} из 4</div>
      <div class="booking-progress">${segments}</div>
      ${pillsHtml}
    </div>
  `
}

function renderStep1() {
  const selected = getSelectedServices()
  const selectedCount = selected.length
  const pills = selected.map((item) => item.name)

  const categoriesHtml = SERVICE_CATEGORIES.map((category) => {
    const isOpen = state.openCategories.has(category.id)
    const selectedInCat = category.items.filter((item) =>
      state.selectedServiceIds.has(item.id)
    ).length
    const badgeCount = selectedInCat > 0 ? selectedInCat : category.items.length
    const badgeClass = selectedInCat > 0 ? 'booking-badge has-selected' : 'booking-badge'

    const itemsHtml = category.items
      .map((item) => {
        const isSelected = state.selectedServiceIds.has(item.id)
        return `
          <button
            type="button"
            class="booking-service-option ${isSelected ? 'selected' : ''}"
            data-action="toggle-service"
            data-service-id="${item.id}"
          >
            <div class="booking-service-left">
              <span class="booking-check">✓</span>
              <div class="booking-service-meta">
                <span class="booking-service-name">${item.name}</span>
                <span class="booking-service-duration">${item.duration}</span>
              </div>
            </div>
            <span class="booking-service-price">${item.priceLabel}</span>
          </button>
        `
      })
      .join('')

    return `
      <div class="booking-category ${isOpen ? 'open' : ''}">
        <button
          type="button"
          class="booking-category-btn"
          data-action="toggle-category"
          data-category-id="${category.id}"
        >
          <span class="booking-category-left">
            <span class="booking-category-title">${category.title}</span>
            <span class="${badgeClass}">${badgeCount}</span>
          </span>
          <span class="booking-chevron">⌄</span>
        </button>
        <div class="booking-category-list">${itemsHtml}</div>
      </div>
    `
  }).join('')

  const emptySummaryHtml =
    selectedCount === 0
      ? `
        <p class="booking-hint">Можно выбрать несколько услуг. Нажмите ещё раз, чтобы отменить выбор.</p>
        <div class="booking-empty-summary">
          <span>Услуги не выбраны</span>
          <span class="booking-badge">0</span>
        </div>
      `
      : ''

  const resetBtnHtml =
    selectedCount > 0
      ? `<button type="button" class="booking-action-btn booking-btn-secondary" data-action="reset-services">Сбросить выбор</button>`
      : ''

  widgetEl.innerHTML = `
    ${renderProgressHeader(pills)}
    <div class="booking-card-body">
      ${emptySummaryHtml}
      <div class="booking-categories">${categoriesHtml}</div>
    </div>
    <div class="booking-card-footer">
      ${resetBtnHtml}
      <button
        type="button"
        class="booking-action-btn booking-btn-primary"
        data-action="next-step"
        ${selectedCount === 0 ? 'disabled' : ''}
      >
        Далее <span class="booking-badge">${selectedCount}</span> &rarr;
      </button>
    </div>
  `
}

function renderStep2() {
  const selectedCount = state.selectedServiceIds.size
  const pills = [...getSelectedCategoryTitles(), pluralizeServices(selectedCount)]

  const daysHtml = DECEMBER_DAYS.map((d) => {
    const isSelected = state.selectedDate && state.selectedDate.day === d.day
    return `
      <button
        type="button"
        class="calendar-day ${isSelected ? 'selected' : ''}"
        data-action="select-date"
        data-day="${d.day}"
      >
        <span class="calendar-day-num">${d.paddedDay}</span>
        <span class="calendar-day-week">${d.weekday}</span>
      </button>
    `
  }).join('')

  widgetEl.innerHTML = `
    ${renderProgressHeader(pills)}
    <div class="booking-card-body">
      <div class="calendar-header">
        <button type="button" class="calendar-nav-btn" disabled title="Запись открыта только на декабрь">&lsaquo;</button>
        <span class="calendar-month">Декабрь 2026</span>
        <button type="button" class="calendar-nav-btn" disabled title="Запись открыта только на декабрь">&rsaquo;</button>
      </div>
      <div class="calendar-grid">${daysHtml}</div>
    </div>
    <div class="booking-card-footer">
      <button type="button" class="booking-action-btn booking-btn-secondary" data-action="prev-step">
        &larr; Назад
      </button>
    </div>
  `
}

function renderStep3() {
  const selectedCount = state.selectedServiceIds.size
  const pills = [
    ...getSelectedCategoryTitles(),
    pluralizeServices(selectedCount),
    state.selectedDate.formatted,
  ]

  const slotsHtml = TIME_SLOTS.map((time) => {
    const isSelected = state.selectedTime === time
    return `
      <button
        type="button"
        class="time-slot-btn ${isSelected ? 'selected' : ''}"
        data-action="select-time"
        data-time="${time}"
      >
        ${time}
      </button>
    `
  }).join('')

  widgetEl.innerHTML = `
    ${renderProgressHeader(pills)}
    <div class="booking-card-body">
      <div class="time-grid">${slotsHtml}</div>
    </div>
    <div class="booking-card-footer">
      <button type="button" class="booking-action-btn booking-btn-secondary" data-action="prev-step">
        &larr; Назад
      </button>
    </div>
  `
}

function renderStep4() {
  const selected = getSelectedServices()
  const pills = [
    ...getSelectedCategoryTitles(),
    pluralizeServices(selected.length),
    state.selectedDate.formatted,
    state.selectedTime,
  ]

  const summaryRowsHtml = selected
    .map(
      (item, idx) =>
        `<div class="summary-service-row">${
          idx === 0 ? `<strong>${item.name}</strong>` : item.name
        } · ${item.priceLabel}</div>`
    )
    .join('')

  widgetEl.innerHTML = `
    ${renderProgressHeader(pills)}
    <form id="booking-confirm-form" novalidate>
      <div class="booking-card-body">
        <div class="booking-summary-box">
          ${summaryRowsHtml}
          <div class="summary-total">Сумма: ${formatTotalPrice(selected)}</div>
          <div class="summary-datetime">
            ${state.selectedDate.formatted} · ${state.selectedTime}
          </div>
        </div>

        <div class="booking-form-fields">
          <div class="booking-field">
            <label for="booking-client-name">Имя</label>
            <input
              id="booking-client-name"
              type="text"
              class="booking-input"
              placeholder="Введите ваше имя"
              value="${escapeHtml(state.clientName)}"
              autocomplete="name"
            />
            <span id="booking-name-error" class="booking-error-msg"></span>
          </div>

          <div class="booking-field">
            <label for="booking-client-phone">Телефон</label>
            <input
              id="booking-client-phone"
              type="tel"
              class="booking-input"
              placeholder="+7 (700) 000-00-00"
              value="${escapeHtml(state.clientPhone)}"
              autocomplete="tel"
            />
            <span id="booking-phone-error" class="booking-error-msg"></span>
          </div>
        </div>
      </div>

      <div class="booking-card-footer">
        <button type="button" class="booking-action-btn booking-btn-secondary" data-action="prev-step">
          &larr; Назад
        </button>
        <button type="submit" class="booking-action-btn booking-btn-primary">
          Записаться к мастеру &rarr;
        </button>
      </div>
    </form>
  `

  const form = document.getElementById('booking-confirm-form')
  const nameInput = document.getElementById('booking-client-name')
  const phoneInput = document.getElementById('booking-client-phone')
  const nameError = document.getElementById('booking-name-error')
  const phoneError = document.getElementById('booking-phone-error')

  nameInput.addEventListener('input', () => {
    state.clientName = nameInput.value
    nameInput.classList.remove('input-error')
    nameError.textContent = ''
  })

  phoneInput.addEventListener('input', () => {
    state.clientPhone = phoneInput.value
    phoneInput.classList.remove('input-error')
    phoneError.textContent = ''
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()

    const trimmedName = nameInput.value.trim()
    const trimmedPhone = phoneInput.value.trim()
    let isValid = true

    if (trimmedName.length < 2 || trimmedName.length > 25) {
      nameInput.classList.add('input-error')
      nameError.textContent = 'Имя должно содержать от 2 до 25 символов.'
      isValid = false
    }

    if (trimmedPhone.length < 5) {
      phoneInput.classList.add('input-error')
      phoneError.textContent = 'Пожалуйста, укажите номер телефона.'
      isValid = false
    }

    if (!isValid) return

    state.clientName = trimmedName
    state.clientPhone = trimmedPhone
    state.step = 5
    render()
  })
}

function renderSuccess() {
  const selected = getSelectedServices()
  const servicesList = selected.map((s) => s.name).join(', ')

  widgetEl.innerHTML = `
    <div class="booking-success">
      <div class="booking-success-icon">✓</div>
      <h3 class="booking-success-title">Вы успешно записаны!</h3>
      <p class="booking-success-text">
        Спасибо, ${escapeHtml(state.clientName)}! Ждём вас в студии KODI (Шопена 23).
      </p>
      <div class="booking-success-details">
        <div><strong>Услуги:</strong> ${escapeHtml(servicesList)}</div>
        <div><strong>Сумма:</strong> ${formatTotalPrice(selected)}</div>
        <div><strong>Дата и время:</strong> ${state.selectedDate.formatted}, ${state.selectedTime}</div>
        <div><strong>Телефон:</strong> ${escapeHtml(state.clientPhone)}</div>
      </div>
      <button type="button" class="booking-action-btn booking-btn-secondary" data-action="restart-booking">
        Записаться ещё раз
      </button>
    </div>
  `
}

function render() {
  if (!widgetEl) return

  if (state.step === 1) renderStep1()
  else if (state.step === 2) renderStep2()
  else if (state.step === 3) renderStep3()
  else if (state.step === 4) renderStep4()
  else renderSuccess()
}

if (widgetEl) {
  widgetEl.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]')
    if (!target) return

    const action = target.dataset.action

    if (action === 'toggle-category') {
      const catId = target.dataset.categoryId
      if (state.openCategories.has(catId)) {
        state.openCategories.delete(catId)
      } else {
        state.openCategories.add(catId)
      }
      render()
    } else if (action === 'toggle-service') {
      const serviceId = target.dataset.serviceId
      if (state.selectedServiceIds.has(serviceId)) {
        state.selectedServiceIds.delete(serviceId)
      } else {
        state.selectedServiceIds.add(serviceId)
      }
      render()
    } else if (action === 'reset-services') {
      state.selectedServiceIds.clear()
      render()
    } else if (action === 'next-step') {
      if (state.step === 1 && state.selectedServiceIds.size > 0) {
        state.step = 2
        render()
      }
    } else if (action === 'prev-step') {
      if (state.step > 1) {
        state.step -= 1
        render()
      }
    } else if (action === 'select-date') {
      const dayNum = Number(target.dataset.day)
      state.selectedDate = DECEMBER_DAYS.find((d) => d.day === dayNum)
      state.step = 3
      render()
    } else if (action === 'select-time') {
      state.selectedTime = target.dataset.time
      state.step = 4
      render()
    } else if (action === 'restart-booking') {
      state.step = 1
      state.openCategories.clear()
      state.selectedServiceIds.clear()
      state.selectedDate = null
      state.selectedTime = null
      state.clientName = ''
      state.clientPhone = ''
      render()
    }
  })

  render()
}