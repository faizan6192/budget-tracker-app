const SUPABASE_URL = "https://ajzzkyfhbpfcwtsxezff.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqenpreWZoYnBmY3d0c3hlemZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NzQwNzksImV4cCI6MjA3NDU1MDA3OX0.6kOqFJ9LWq4nkeCPL5v0_IrYEKEZOdR73-z0no1j5Rk"; // 🔑 replace with your anon key from Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);



// ===== DOM Elements =====
const monthlyBudgetEl = document.getElementById("monthly-budget");
const totalSpentEl = document.getElementById("total-spent");
const remainingBudgetEl = document.getElementById("remaining-budget");
const progressFill = document.getElementById("progress-fill");
const predictionMsg = document.getElementById("prediction-message");
const expensesUl = document.getElementById("expenses");
const form = document.getElementById("add-expense-form");

let monthlyBudget = 2000;
let expenses = [];

// ===== Update Summary =====
function updateSummary() {
  if (expenses.length === 0) {
    totalSpentEl.textContent = "0.00";
    remainingBudgetEl.textContent = monthlyBudget.toFixed(2);
    progressFill.style.width = "0%";
    predictionMsg.textContent = "Enter some expenses to see your forecast!";
    return;
  }

  let totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  let remaining = monthlyBudget - totalSpent;

  monthlyBudgetEl.textContent = monthlyBudget.toFixed(2);
  totalSpentEl.textContent = totalSpent.toFixed(2);
  remainingBudgetEl.textContent = remaining.toFixed(2);

  let percent = (totalSpent / monthlyBudget) * 100;
  progressFill.style.width = Math.min(percent, 100) + "%";

  updatePrediction(totalSpent);
}

// ===== Prediction =====
function updatePrediction(totalSpent) {
  let today = new Date().getDate();
  let daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  let avgPerDay = totalSpent / today;
  let projectedTotal = avgPerDay * daysInMonth;

  if (projectedTotal > monthlyBudget) {
    let overshootDay = Math.floor(monthlyBudget / avgPerDay);
    predictionMsg.textContent = `⚠️ At this rate, you'll overspend by day ${overshootDay}.`;
  } else {
    predictionMsg.textContent = `✅ You are on track! Estimated spend: $${projectedTotal.toFixed(2)}.`;
  }
}

// ===== Render Expenses =====
function renderExpenses() {
  expensesUl.innerHTML = "";
  expenses.forEach((exp, index) => {
    let li = document.createElement("li");
    li.className = "expense-item";
    li.innerHTML = `
      <div>
        <strong>${exp.description}</strong> - $${exp.amount.toFixed(2)}
        <div class="expense-category">${exp.category}</div>
      </div>
      <div class="expense-actions">
        <button class="edit-btn" onclick="editExpense(${index})">Edit</button>
        <button class="delete-btn" onclick="deleteExpense(${index})">Delete</button>
      </div>
    `;
    expensesUl.appendChild(li);
  });
}

// ===== Add Expense =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const description = document.getElementById("description").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;

  if (isNaN(amount) || amount <= 0) return;

  const newExpense = { description, amount, category, date: new Date() };
  expenses.push(newExpense);

  renderExpenses();
  updateSummary();
  form.reset();
});

// ===== Delete Expense =====
function deleteExpense(index) {
  expenses.splice(index, 1);
  renderExpenses();
  updateSummary();
}

// ===== Edit Expense =====
function editExpense(index) {
  const exp = expenses[index];
  document.getElementById("description").value = exp.description;
  document.getElementById("amount").value = exp.amount;
  document.getElementById("category").value = exp.category;
  deleteExpense(index);
}

// ===== Initialize =====
updateSummary();
