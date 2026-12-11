
import './style.css'

// ==============================
// ตัวแปรหลัก
// ==============================

let totalIncome = 0
let totalExpense = 0

let transactions =
  JSON.parse(localStorage.getItem('transactions')) || []

let currentFilter = 'all'
let currentPeriod = 'all'
let editingId = null
let searchKeyword = ''

let savingsGoal =
  Number(localStorage.getItem('savingsGoal')) || 0

let categoryBudgets =
  JSON.parse(localStorage.getItem('categoryBudgets')) || {}

const incomeCategories = [
  'เงินเดือน',
  'งานเสริม',
  'ธุรกิจ',
  'ของขวัญ',
  'อื่น ๆ'
]

const expenseCategories = [
  'อาหาร',
  'เดินทาง',
  'ช้อปปิ้ง',
  'บิลและค่าน้ำไฟ',
  'การศึกษา',
  'สุขภาพ',
  'ความบันเทิง',
  'อื่น ๆ'
]

const pieColors = [
  '#16a34a', '#3b82f6', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
  '#64748b'
]

// ==============================
// สร้างหน้าเว็บไซต์
// ==============================

document.querySelector('#app').innerHTML = `
  <h1>My Money</h1>

  <div class="period-card">
    <label for="period-filter" class="field-label">
      เลือกช่วงเวลาที่ต้องการดู
    </label>
    <select id="period-filter">
      <option value="all">ทั้งหมด</option>
      <option value="today">วันนี้</option>
      <option value="week">สัปดาห์นี้</option>
      <option value="month">เดือนนี้</option>
      <option value="year">ปีนี้</option>
    </select>
    <p id="period-note" class="period-note"></p>
  </div>

  <div class="balance-card">
    <p id="balance-label">ยอดเงินคงเหลือทั้งหมด</p>
    <h2 id="balance">0 บาท</h2>
  </div>

  <div class="summary-container">
    <div class="summary-card income">
      <p id="income-label">รายรับทั้งหมด</p>
      <h2 id="total-income">0 บาท</h2>
    </div>
    <div class="summary-card expense">
      <p id="expense-label">รายจ่ายทั้งหมด</p>
      <h2 id="total-expense">0 บาท</h2>
    </div>
  </div>

  <div class="chart-card">
    <h2>กราฟรายรับและรายจ่าย</h2>

    <div class="chart-row">
      <div class="chart-label">
        <span>รายรับ</span>
        <strong id="chart-income-value">0 บาท</strong>
      </div>
      <div class="chart-background">
        <div id="chart-income-bar" class="chart-bar income-bar"></div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-label">
        <span>รายจ่าย</span>
        <strong id="chart-expense-value">0 บาท</strong>
      </div>
      <div class="chart-background">
        <div id="chart-expense-bar" class="chart-bar expense-bar"></div>
      </div>
    </div>

    <p class="chart-note" id="chart-note">
      เพิ่มรายการเพื่อดูกราฟของคุณ
    </p>
  </div>

  <div class="category-card">
    <h2>สรุปรายจ่ายตามหมวดหมู่</h2>
    <div id="category-summary"></div>
  </div>

  <div class="pie-card">
    <h2>สัดส่วนรายจ่าย</h2>
    <p class="pie-description">ดูว่าคุณใช้เงินไปกับอะไรบ้าง</p>

    <div id="pie-chart" class="pie-chart">
      <div class="pie-center">
        <span>รายจ่ายรวม</span>
        <strong id="pie-total">0 บาท</strong>
      </div>
    </div>

    <div id="pie-legend" class="pie-legend"></div>
    <p id="pie-note" class="chart-note">
      เพิ่มรายการรายจ่ายเพื่อดูกราฟ
    </p>
  </div>

  <div class="savings-card">
    <h2>เป้าหมายการออมเงิน</h2>
    <p class="savings-description">
      ตั้งเป้าหมายเงินออมของคุณ แล้วติดตามความคืบหน้าได้ที่นี่
    </p>

    <label for="savings-goal-input" class="field-label">
      เป้าหมายที่ต้องการเก็บ (บาท)
    </label>

    <div class="savings-form">
      <input type="number" id="savings-goal-input"
        placeholder="เช่น 10000" min="1" step="0.01">
      <button type="button" id="savings-goal-button">
        บันทึกเป้าหมาย
      </button>
    </div>

    <div class="savings-progress">
      <div class="savings-progress-label">
        <span>ความคืบหน้าการออม</span>
        <strong id="savings-percentage">0%</strong>
      </div>
      <div class="savings-progress-background">
        <div id="savings-progress-bar"
          class="savings-progress-bar"></div>
      </div>
    </div>

    <div class="savings-details">
      <div>
        <span>เงินออมปัจจุบัน</span>
        <strong id="savings-current">0 บาท</strong>
      </div>
      <div>
        <span>เป้าหมาย</span>
        <strong id="savings-target">0 บาท</strong>
      </div>
      <div>
        <span>เหลืออีก</span>
        <strong id="savings-remaining">0 บาท</strong>
      </div>
    </div>

    <p id="savings-message" class="savings-message">
      ตั้งเป้าหมายเพื่อเริ่มออมเงิน
    </p>
  </div>

  <div class="budget-card">
    <h2>งบประมาณรายเดือน</h2>
    <p class="budget-description">
      ตั้งงบประมาณสำหรับแต่ละหมวดหมู่ และติดตามการใช้เงินในเดือนนี้
    </p>

    <label for="budget-category" class="field-label">
      เลือกหมวดหมู่รายจ่าย
    </label>

    <div class="budget-form">
      <select id="budget-category"></select>
      <input type="number" id="budget-amount"
        placeholder="งบประมาณ (บาท)" min="0.01" step="0.01">
      <button type="button" id="budget-save-button">
        บันทึกงบ
      </button>
    </div>

    <div id="budget-list"></div>
    <p class="budget-note">
      คำนวณจากรายการรายจ่ายของเดือนปัจจุบันเท่านั้น
    </p>
  </div>

  <!-- ระบบสำรองและส่งออกข้อมูล -->
  <div class="backup-card">
    <h2>สำรองและจัดการข้อมูล</h2>
    <p class="backup-description">
      ดาวน์โหลดข้อมูลเก็บไว้ หรือกู้คืนข้อมูลจากไฟล์สำรอง
    </p>

    <button type="button" id="export-csv-button"
      class="backup-button">
      ดาวน์โหลดประวัติเป็น CSV
    </button>

    <button type="button" id="backup-json-button"
      class="backup-button">
      สำรองข้อมูลทั้งหมดเป็น JSON
    </button>

    <div class="restore-section">
      <label for="restore-file" class="field-label">
        เลือกไฟล์สำรอง JSON เพื่อนำข้อมูลกลับมา
      </label>
      <input type="file" id="restore-file" accept=".json,application/json">
      <button type="button" id="restore-json-button"
        class="backup-button restore-button">
        กู้คืนข้อมูลจากไฟล์
      </button>
    </div>

    <p class="backup-warning">
      คำเตือน: การกู้คืนจะแทนที่ข้อมูลปัจจุบันทั้งหมด
      แนะนำให้สำรองข้อมูลปัจจุบันก่อนกู้คืน
    </p>
  </div>

  <div class="form-card">
    <h2 id="form-title">เพิ่มรายการ</h2>

    <form id="transaction-form">
      <input type="text" id="name"
        placeholder="ชื่อรายการ" required>

      <input type="number" id="amount"
        placeholder="จำนวนเงิน" min="0.01" step="0.01" required>

      <select id="type">
        <option value="income">รายรับ</option>
        <option value="expense">รายจ่าย</option>
      </select>

      <label for="category" class="field-label">หมวดหมู่</label>
      <select id="category" required></select>

      <button type="submit" id="save-button">
        บันทึกรายการ
      </button>

      <button type="button" id="cancel-button" hidden>
        ยกเลิกการแก้ไข
      </button>
    </form>
  </div>

  <div class="history-card">
    <h2>ประวัติรายการ</h2>

    <input type="text" id="search"
      placeholder="ค้นหาชื่อหรือหมวดหมู่...">

    <select id="filter">
      <option value="all">แสดงทั้งหมด</option>
      <option value="income">แสดงเฉพาะรายรับ</option>
      <option value="expense">แสดงเฉพาะรายจ่าย</option>
    </select>

    <p id="result-count" class="result-count"></p>
    <div id="transaction-list"></div>
  </div>
`

// ==============================
// เลือก Element
// ==============================

const transactionForm = document.querySelector('#transaction-form')
const transactionList = document.querySelector('#transaction-list')

const filterSelect = document.querySelector('#filter')
const searchInput = document.querySelector('#search')
const periodSelect = document.querySelector('#period-filter')

const nameInput = document.querySelector('#name')
const amountInput = document.querySelector('#amount')
const typeInput = document.querySelector('#type')
const categoryInput = document.querySelector('#category')

const saveButton = document.querySelector('#save-button')
const cancelButton = document.querySelector('#cancel-button')
const formTitle = document.querySelector('#form-title')

const savingsGoalInput = document.querySelector('#savings-goal-input')
const savingsGoalButton = document.querySelector('#savings-goal-button')

const budgetCategoryInput = document.querySelector('#budget-category')
const budgetAmountInput = document.querySelector('#budget-amount')
const budgetSaveButton = document.querySelector('#budget-save-button')

// ==============================
// ฟังก์ชันพื้นฐาน
// ==============================

function formatMoney(amount) {
  return Number(amount).toLocaleString('th-TH') + ' บาท'
}

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getTransactionsForPeriod() {
  if (currentPeriod === 'all') return transactions

  const today = new Date()
  const todayKey = getLocalDateKey(today)

  let startDate
  let endDate

  if (currentPeriod === 'today') {
    startDate = todayKey
    endDate = todayKey
  }

  if (currentPeriod === 'week') {
    const dayOfWeek = today.getDay()
    const difference = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

    const monday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + difference
    )

    const sunday = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + 6
    )

    startDate = getLocalDateKey(monday)
    endDate = getLocalDateKey(sunday)
  }

  if (currentPeriod === 'month') {
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    startDate = `${year}-${month}-01`
    endDate = `${year}-${month}-31`
  }

  if (currentPeriod === 'year') {
    const year = today.getFullYear()
    startDate = `${year}-01-01`
    endDate = `${year}-12-31`
  }

  return transactions.filter((item) => {
    return item.dateKey &&
      item.dateKey >= startDate &&
      item.dateKey <= endDate
  })
}

function updateCategoryOptions(selectedCategory = '') {
  const categories = typeInput.value === 'income'
    ? incomeCategories
    : expenseCategories

  categoryInput.innerHTML = ''

  categories.forEach((category) => {
    const option = document.createElement('option')
    option.value = category
    option.textContent = category
    categoryInput.appendChild(option)
  })

  if (selectedCategory && !categories.includes(selectedCategory)) {
    const oldOption = document.createElement('option')
    oldOption.value = selectedCategory
    oldOption.textContent = selectedCategory
    categoryInput.appendChild(oldOption)
  }

  if (selectedCategory) categoryInput.value = selectedCategory
}

function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions))
}

function saveBudgets() {
  localStorage.setItem('categoryBudgets', JSON.stringify(categoryBudgets))
}

// ==============================
// กราฟแท่ง
// ==============================

function updateChart() {
  const incomeBar = document.querySelector('#chart-income-bar')
  const expenseBar = document.querySelector('#chart-expense-bar')
  const maxAmount = Math.max(totalIncome, totalExpense)

  incomeBar.style.width =
    maxAmount > 0 ? (totalIncome / maxAmount) * 100 + '%' : '0%'

  expenseBar.style.width =
    maxAmount > 0 ? (totalExpense / maxAmount) * 100 + '%' : '0%'

  document.querySelector('#chart-income-value').textContent =
    formatMoney(totalIncome)

  document.querySelector('#chart-expense-value').textContent =
    formatMoney(totalExpense)

  const note = document.querySelector('#chart-note')

  if (maxAmount === 0) {
    note.textContent = 'ยังไม่มีข้อมูลในช่วงเวลานี้'
  } else if (totalIncome > totalExpense) {
    note.textContent = 'รายรับของคุณมากกว่ารายจ่าย'
  } else if (totalExpense > totalIncome) {
    note.textContent = 'รายจ่ายของคุณมากกว่ารายรับ'
  } else {
    note.textContent = 'รายรับและรายจ่ายเท่ากัน'
  }
}

// ==============================
// สรุปหมวดหมู่
// ==============================

function getCategoryTotals(periodTransactions) {
  const totals = {}

  periodTransactions.forEach((item) => {
    if (item.type !== 'expense') return

    const category = item.category || 'ไม่ระบุหมวดหมู่'
    totals[category] = (totals[category] || 0) + Number(item.amount)
  })

  return Object.entries(totals).sort((a, b) => b[1] - a[1])
}

function updateCategorySummary(periodTransactions) {
  const container = document.querySelector('#category-summary')
  container.innerHTML = ''

  const categories = getCategoryTotals(periodTransactions)

  if (categories.length === 0) {
    container.innerHTML =
      '<p class="empty-message">ยังไม่มีข้อมูลรายจ่ายในช่วงเวลานี้</p>'
    return
  }

  const maxAmount = categories[0][1]

  categories.forEach(([category, amount]) => {
    const row = document.createElement('div')
    row.className = 'category-row'

    const label = document.createElement('div')
    label.className = 'category-label'

    const name = document.createElement('span')
    name.textContent = category

    const value = document.createElement('strong')
    value.textContent = formatMoney(amount)

    const background = document.createElement('div')
    background.className = 'category-background'

    const bar = document.createElement('div')
    bar.className = 'category-bar'
    bar.style.width = (amount / maxAmount) * 100 + '%'

    label.append(name, value)
    background.appendChild(bar)
    row.append(label, background)
    container.appendChild(row)
  })
}

// ==============================
// กราฟวงกลม
// ==============================

function updatePieChart(periodTransactions) {
  const pieChart = document.querySelector('#pie-chart')
  const pieLegend = document.querySelector('#pie-legend')
  const pieTotal = document.querySelector('#pie-total')
  const pieNote = document.querySelector('#pie-note')

  const categories = getCategoryTotals(periodTransactions)
  const total = categories.reduce((sum, item) => sum + item[1], 0)

  pieChart.style.background = '#e5e7eb'
  pieLegend.innerHTML = ''
  pieTotal.textContent = formatMoney(total)

  if (total === 0) {
    pieNote.textContent = 'ยังไม่มีข้อมูลรายจ่ายในช่วงเวลานี้'
    return
  }

  let currentAngle = 0
  const gradientParts = []

  categories.forEach(([category, amount], index) => {
    const percentage = (amount / total) * 100
    const endAngle = currentAngle + (amount / total) * 360
    const color = pieColors[index % pieColors.length]

    gradientParts.push(`${color} ${currentAngle}deg ${endAngle}deg`)
    currentAngle = endAngle

    const item = document.createElement('div')
    item.className = 'pie-legend-item'

    const colorBox = document.createElement('span')
    colorBox.className = 'pie-color'
    colorBox.style.backgroundColor = color

    const name = document.createElement('span')
    name.className = 'pie-name'
    name.textContent = category

    const detail = document.createElement('strong')
    detail.textContent =
      `${percentage.toFixed(1)}% (${formatMoney(amount)})`

    item.append(colorBox, name, detail)
    pieLegend.appendChild(item)
  })

  pieChart.style.background =
    `conic-gradient(${gradientParts.join(', ')})`

  pieNote.textContent = `มีทั้งหมด ${categories.length} หมวดหมู่`
}

// ==============================
// เป้าหมายการออม
// ==============================

function updateSavingsGoal() {
  const allIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const allExpense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const currentSavings = Math.max(0, allIncome - allExpense)

  const percentage = savingsGoal > 0
    ? Math.min((currentSavings / savingsGoal) * 100, 100)
    : 0

  const remaining = Math.max(0, savingsGoal - currentSavings)

  document.querySelector('#savings-current').textContent =
    formatMoney(currentSavings)

  document.querySelector('#savings-target').textContent =
    formatMoney(savingsGoal)

  document.querySelector('#savings-remaining').textContent =
    formatMoney(remaining)

  document.querySelector('#savings-percentage').textContent =
    percentage.toFixed(1) + '%'

  document.querySelector('#savings-progress-bar').style.width =
    percentage + '%'

  const message = document.querySelector('#savings-message')

  if (savingsGoal <= 0) {
    message.textContent = 'ตั้งเป้าหมายเพื่อเริ่มออมเงิน'
  } else if (currentSavings >= savingsGoal) {
    message.textContent = 'ยินดีด้วย! คุณทำเป้าหมายการออมสำเร็จแล้ว 🎉'
  } else {
    message.textContent =
      `อีก ${formatMoney(remaining)} ก็จะถึงเป้าหมายแล้ว สู้ ๆ!`
  }
}

// ==============================
// งบประมาณรายเดือน
// ==============================

function updateBudgetCategoryOptions() {
  budgetCategoryInput.innerHTML = ''

  expenseCategories.forEach((category) => {
    const option = document.createElement('option')
    option.value = category
    option.textContent = category
    budgetCategoryInput.appendChild(option)
  })
}

function getMonthlyExpense(category) {
  const currentMonth = getLocalDateKey().slice(0, 7)

  return transactions
    .filter((item) =>
      item.type === 'expense' &&
      item.category === category &&
      item.dateKey &&
      item.dateKey.startsWith(currentMonth)
    )
    .reduce((sum, item) => sum + Number(item.amount), 0)
}

function updateBudgetSummary() {
  const budgetList = document.querySelector('#budget-list')
  budgetList.innerHTML = ''

  const categories = Object.entries(categoryBudgets)
    .filter(([, amount]) => Number(amount) > 0)

  if (categories.length === 0) {
    budgetList.innerHTML =
      '<p class="empty-message">ยังไม่มีงบประมาณ กรุณาตั้งงบของคุณ</p>'
    return
  }

  categories.forEach(([category, budget]) => {
    const budgetAmount = Number(budget)
    const spent = getMonthlyExpense(category)
    const percentage = (spent / budgetAmount) * 100

    let statusText = 'อยู่ในงบประมาณ'
    let statusClass = 'budget-normal'

    if (percentage >= 100) {
      statusText = 'ใช้เงินเกินงบประมาณแล้ว!'
      statusClass = 'budget-over'
    } else if (percentage >= 80) {
      statusText = 'ใกล้ถึงงบประมาณแล้ว'
      statusClass = 'budget-warning'
    }

    const item = document.createElement('div')
    item.className = 'budget-item'

    const heading = document.createElement('div')
    heading.className = 'budget-item-heading'

    const name = document.createElement('strong')
    name.textContent = category

    const status = document.createElement('span')
    status.className = statusClass
    status.textContent = statusText

    heading.append(name, status)

    const details = document.createElement('div')
    details.className = 'budget-details'

    const spentText = document.createElement('span')
    spentText.textContent = `ใช้ไป ${formatMoney(spent)}`

    const budgetText = document.createElement('strong')
    budgetText.textContent = `งบ ${formatMoney(budgetAmount)}`

    details.append(spentText, budgetText)

    const background = document.createElement('div')
    background.className = 'budget-progress-background'

    const bar = document.createElement('div')
    bar.className = 'budget-progress-bar'
    bar.style.width = Math.min(percentage, 100) + '%'

    if (percentage >= 100) {
      bar.classList.add('budget-bar-over')
    } else if (percentage >= 80) {
      bar.classList.add('budget-bar-warning')
    }

    background.appendChild(bar)

    const percentageText = document.createElement('p')
    percentageText.className = 'budget-percentage'
    percentageText.textContent = `${percentage.toFixed(1)}%`

    const deleteButton = document.createElement('button')
    deleteButton.type = 'button'
    deleteButton.className = 'budget-delete-button'
    deleteButton.textContent = 'ลบงบประมาณ'

    deleteButton.addEventListener('click', () => {
      if (confirm(`ต้องการลบงบประมาณหมวด ${category} หรือไม่?`)) {
        delete categoryBudgets[category]
        saveBudgets()
        updateBudgetSummary()
      }
    })

    item.append(heading, details, background, percentageText, deleteButton)
    budgetList.appendChild(item)
  })
}

// ==============================
// อัปเดตยอดรวม
// ==============================

function updateSummary() {
  totalIncome = 0
  totalExpense = 0

  const periodTransactions = getTransactionsForPeriod()

  periodTransactions.forEach((item) => {
    const amount = Number(item.amount)

    if (item.type === 'income') totalIncome += amount
    if (item.type === 'expense') totalExpense += amount
  })

  const balance = totalIncome - totalExpense
  const isAllPeriod = currentPeriod === 'all'

  document.querySelector('#balance').textContent = formatMoney(balance)
  document.querySelector('#total-income').textContent = formatMoney(totalIncome)
  document.querySelector('#total-expense').textContent = formatMoney(totalExpense)

  document.querySelector('#balance-label').textContent =
    isAllPeriod ? 'ยอดเงินคงเหลือทั้งหมด' : 'ยอดคงเหลือในช่วงเวลา'

  document.querySelector('#income-label').textContent =
    isAllPeriod ? 'รายรับทั้งหมด' : 'รายรับในช่วงเวลา'

  document.querySelector('#expense-label').textContent =
    isAllPeriod ? 'รายจ่ายทั้งหมด' : 'รายจ่ายในช่วงเวลา'

  const oldTransactions = transactions.filter((item) => !item.dateKey)
  const periodNote = document.querySelector('#period-note')

  if (currentPeriod !== 'all' && oldTransactions.length > 0) {
    periodNote.textContent =
      `มีรายการเก่า ${oldTransactions.length} รายการที่ไม่มีข้อมูลวันที่แบบใหม่ จึงยังไม่ถูกรวมในยอดช่วงเวลานี้`
  } else if (currentPeriod === 'all') {
    periodNote.textContent = 'แสดงยอดรวมจากรายการทั้งหมด'
  } else {
    periodNote.textContent = 'แสดงเฉพาะรายการที่อยู่ในช่วงเวลาที่เลือก'
  }

  updateChart()
  updateCategorySummary(periodTransactions)
  updatePieChart(periodTransactions)
  updateSavingsGoal()
  updateBudgetSummary()
}

// ==============================
// แก้ไขและแสดงประวัติรายการ
// ==============================

function cancelEditing() {
  editingId = null
  transactionForm.reset()

  formTitle.textContent = 'เพิ่มรายการ'
  saveButton.textContent = 'บันทึกรายการ'
  cancelButton.hidden = true

  updateCategoryOptions()
}

function showTransactions() {
  transactionList.innerHTML = ''

  let filteredTransactions = transactions

  if (currentFilter === 'income') {
    filteredTransactions = filteredTransactions.filter(
      (item) => item.type === 'income'
    )
  } else if (currentFilter === 'expense') {
    filteredTransactions = filteredTransactions.filter(
      (item) => item.type === 'expense'
    )
  }

  if (searchKeyword !== '') {
    filteredTransactions = filteredTransactions.filter((item) => {
      const name = (item.name || '').toLowerCase()
      const category = (item.category || '').toLowerCase()
      const keyword = searchKeyword.toLowerCase()

      return name.includes(keyword) || category.includes(keyword)
    })
  }

  document.querySelector('#result-count').textContent =
    `พบ ${filteredTransactions.length} รายการ`

  if (filteredTransactions.length === 0) {
    transactionList.innerHTML =
      '<p class="empty-message">ไม่พบรายการที่ค้นหา</p>'
    return
  }

  filteredTransactions.forEach((item) => {
    const transactionItem = document.createElement('div')
    transactionItem.className = 'transaction-item'
    transactionItem.classList.add(
      item.type === 'income' ? 'income-item' : 'expense-item'
    )

    const information = document.createElement('div')
    information.className = 'transaction-information'

    const transactionName = document.createElement('span')
    transactionName.className = 'transaction-name'
    transactionName.textContent = item.name

    const transactionCategory = document.createElement('p')
    transactionCategory.className = 'transaction-category'
    transactionCategory.textContent =
      item.category || 'ไม่ระบุหมวดหมู่'

    const transactionDate = document.createElement('p')
    transactionDate.className = 'transaction-date'
    transactionDate.textContent = item.date || 'ไม่ระบุวันที่'

    information.append(
      transactionName,
      transactionCategory,
      transactionDate
    )

    const transactionAmount = document.createElement('strong')
    transactionAmount.textContent =
      (item.type === 'income' ? '+ ' : '- ') + formatMoney(item.amount)

    const editButton = document.createElement('button')
    editButton.className = 'edit-button'
    editButton.textContent = 'แก้ไข'

    editButton.addEventListener('click', () => {
      editingId = item.id

      nameInput.value = item.name
      amountInput.value = item.amount
      typeInput.value = item.type

      updateCategoryOptions(item.category || '')

      formTitle.textContent = 'แก้ไขรายการ'
      saveButton.textContent = 'บันทึกการแก้ไข'
      cancelButton.hidden = false

      formTitle.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    })

    const deleteButton = document.createElement('button')
    deleteButton.className = 'delete-button'
    deleteButton.textContent = 'ลบ'

    deleteButton.addEventListener('click', () => {
      if (!confirm('ต้องการลบรายการนี้หรือไม่?')) return

      transactions = transactions.filter(
        (transaction) => transaction.id !== item.id
      )

      if (editingId === item.id) cancelEditing()

      saveTransactions()
      showTransactions()
      updateSummary()
    })

    transactionItem.append(
      information,
      transactionAmount,
      editButton,
      deleteButton
    )

    transactionList.appendChild(transactionItem)
  })
}

// ==============================
// ส่งออก CSV
// ==============================

function exportCSV() {
  if (transactions.length === 0) {
    alert('ยังไม่มีรายการให้ส่งออก')
    return
  }

  const headers = [
    'วันที่',
    'ชื่อรายการ',
    'ประเภท',
    'หมวดหมู่',
    'จำนวนเงิน'
  ]

  const rows = transactions.map((item) => [
    item.date || '',
    item.name || '',
    item.type === 'income' ? 'รายรับ' : 'รายจ่าย',
    item.category || 'ไม่ระบุหมวดหมู่',
    Number(item.amount)
  ])

  // ป้องกันเครื่องหมายคำพูดและเครื่องหมายจุลภาคใน CSV
  const escapeCSV = (value) => {
    const text = String(value ?? '')
    return '"' + text.replace(/"/g, '""') + '"'
  }

  const csvContent = [
    headers,
    ...rows
  ].map((row) => row.map(escapeCSV).join(',')).join('\r\n')

  // BOM ช่วยให้ Excel อ่านภาษาไทยได้ถูกต้อง
  const blob = new Blob(
    ['\uFEFF' + csvContent],
    { type: 'text/csv;charset=utf-8;' }
  )

  downloadFile(blob, `my-money-${getLocalDateKey()}.csv`)
}

// ==============================
// สำรองข้อมูล JSON
// ==============================

function backupJSON() {
  const backupData = {
    appName: 'My Money',
    version: 1,
    backupDate: new Date().toISOString(),
    transactions: transactions,
    savingsGoal: savingsGoal,
    categoryBudgets: categoryBudgets
  }

  const jsonContent = JSON.stringify(backupData, null, 2)

  const blob = new Blob(
    [jsonContent],
    { type: 'application/json;charset=utf-8;' }
  )

  downloadFile(blob, `my-money-backup-${getLocalDateKey()}.json`)
}

// ==============================
// ดาวน์โหลดไฟล์
// ==============================

function downloadFile(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// ==============================
// ตรวจสอบไฟล์ JSON ก่อนกู้คืน
// ==============================

function validateBackupData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false
  }

  if (!Array.isArray(data.transactions)) {
    return false
  }

  if (
    typeof data.savingsGoal !== 'number' ||
    !Number.isFinite(data.savingsGoal) ||
    data.savingsGoal < 0
  ) {
    return false
  }

  if (
    !data.categoryBudgets ||
    typeof data.categoryBudgets !== 'object' ||
    Array.isArray(data.categoryBudgets)
  ) {
    return false
  }

  const validTransactions = data.transactions.every((item) => {
    return (
      item &&
      typeof item === 'object' &&
      item.id !== undefined &&
      typeof item.name === 'string' &&
      item.name.trim() !== '' &&
      Number.isFinite(Number(item.amount)) &&
      Number(item.amount) > 0 &&
      ['income', 'expense'].includes(item.type)
    )
  })

  if (!validTransactions) return false

  const validBudgets = Object.values(data.categoryBudgets).every((amount) => {
    return Number.isFinite(Number(amount)) && Number(amount) > 0
  })

  return validBudgets
}

// ==============================
// กู้คืนข้อมูลจาก JSON
// ==============================

async function restoreJSON() {
  const fileInput = document.querySelector('#restore-file')
  const file = fileInput.files[0]

  if (!file) {
    alert('กรุณาเลือกไฟล์ JSON ก่อน')
    return
  }

  if (!file.name.toLowerCase().endsWith('.json')) {
    alert('กรุณาเลือกไฟล์นามสกุล .json เท่านั้น')
    return
  }

  try {
    const fileText = await file.text()
    const backupData = JSON.parse(fileText)

    if (!validateBackupData(backupData)) {
      alert('ไฟล์สำรองไม่ถูกต้อง หรือมีข้อมูลไม่ครบถ้วน')
      fileInput.value = ''
      return
    }

    const confirmed = confirm(
      'คุณต้องการกู้คืนข้อมูลใช่หรือไม่?\n\n' +
      'ข้อมูลปัจจุบันจะถูกแทนที่ด้วยข้อมูลจากไฟล์สำรอง'
    )

    if (!confirmed) return

    // เก็บข้อมูลเดิมไว้ก่อน เผื่อเกิดข้อผิดพลาดระหว่างบันทึก
    const oldData = {
      transactions: localStorage.getItem('transactions'),
      savingsGoal: localStorage.getItem('savingsGoal'),
      categoryBudgets: localStorage.getItem('categoryBudgets')
    }

    try {
      localStorage.setItem(
        'transactions',
        JSON.stringify(backupData.transactions)
      )

      localStorage.setItem(
        'savingsGoal',
        String(backupData.savingsGoal)
      )

      localStorage.setItem(
        'categoryBudgets',
        JSON.stringify(backupData.categoryBudgets)
      )
    } catch (saveError) {
      // ถ้าบันทึกไม่สำเร็จ ให้คืนข้อมูลเดิม
      Object.entries(oldData).forEach(([key, value]) => {
        if (value === null) {
          localStorage.removeItem(key)
        } else {
          localStorage.setItem(key, value)
        }
      })

      throw saveError
    }

    alert('กู้คืนข้อมูลเรียบร้อยแล้ว เว็บไซต์จะโหลดใหม่')
    window.location.reload()
  } catch (error) {
    console.error('Restore error:', error)
    alert('ไม่สามารถอ่านหรือกู้คืนไฟล์นี้ได้ กรุณาตรวจสอบไฟล์อีกครั้ง')
  }
}

// ==============================
// Event Listener
// ==============================

typeInput.addEventListener('change', () => {
  updateCategoryOptions()
})

searchInput.addEventListener('input', (event) => {
  searchKeyword = event.target.value.trim()
  showTransactions()
})

filterSelect.addEventListener('change', (event) => {
  currentFilter = event.target.value
  showTransactions()
})

periodSelect.addEventListener('change', (event) => {
  currentPeriod = event.target.value
  updateSummary()
})

savingsGoalButton.addEventListener('click', () => {
  const goalAmount = Number(savingsGoalInput.value)

  if (!Number.isFinite(goalAmount) || goalAmount <= 0) {
    alert('กรุณากรอกเป้าหมายเป็นจำนวนเงินที่มากกว่า 0')
    return
  }

  savingsGoal = goalAmount
  localStorage.setItem('savingsGoal', String(savingsGoal))

  savingsGoalInput.value = ''
  updateSavingsGoal()

  alert('บันทึกเป้าหมายการออมเรียบร้อยแล้ว')
})

budgetSaveButton.addEventListener('click', () => {
  const category = budgetCategoryInput.value
  const amount = Number(budgetAmountInput.value)

  if (!category || !Number.isFinite(amount) || amount <= 0) {
    alert('กรุณากรอกงบประมาณให้มากกว่า 0')
    return
  }

  categoryBudgets[category] = amount
  saveBudgets()

  budgetAmountInput.value = ''
  updateBudgetSummary()

  alert(`บันทึกงบประมาณหมวด ${category} เรียบร้อยแล้ว`)
})

transactionForm.addEventListener('submit', (event) => {
  event.preventDefault()

  const name = nameInput.value.trim()
  const amount = Number(amountInput.value)
  const type = typeInput.value
  const category = categoryInput.value

  if (
    name === '' ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    category === ''
  ) {
    alert('กรุณากรอกข้อมูลให้ถูกต้อง')
    return
  }

  if (editingId !== null) {
    const transaction = transactions.find(
      (item) => item.id === editingId
    )

    if (transaction) {
      transaction.name = name
      transaction.amount = amount
      transaction.type = type
      transaction.category = category
    }

    alert('แก้ไขรายการเรียบร้อยแล้ว')
    cancelEditing()
  } else {
    transactions.push({
      id: Date.now(),
      name,
      amount,
      type,
      category,
      date: new Date().toLocaleDateString('th-TH'),
      dateKey: getLocalDateKey()
    })

    transactionForm.reset()
    updateCategoryOptions()
  }

  saveTransactions()
  showTransactions()
  updateSummary()
})

cancelButton.addEventListener('click', cancelEditing)

// ปุ่มส่งออกและสำรองข้อมูล
document.querySelector('#export-csv-button')
  .addEventListener('click', exportCSV)

document.querySelector('#backup-json-button')
  .addEventListener('click', backupJSON)

document.querySelector('#restore-json-button')
  .addEventListener('click', restoreJSON)

// ==============================
// เริ่มต้นเว็บไซต์
// ==============================

updateCategoryOptions()
updateBudgetCategoryOptions()
showTransactions()
updateSummary()
