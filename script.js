let entries = JSON.parse(localStorage.getItem("entries") || "[]");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const entryList = document.getElementById("entry-list");
const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expense");
const balanceDisplay = document.getElementById("net-balance");
const resetBtn = document.getElementById("reset-btn");
const addBtn = document.getElementById("add-btn");
const darkToggle = document.getElementById("toggle-dark");
const csvBtn = document.getElementById("download-csv");
const ctx = document.getElementById("expense-chart").getContext("2d");

let editingIndex = null;

function updateLocalStorage() {
  localStorage.setItem("entries", JSON.stringify(entries));
}

function clearInputs() {
  descriptionInput.value = "";
  amountInput.value = "";
  categoryInput.value = "General";
  editingIndex = null;
}

function render() {
  entryList.innerHTML = "";
  let income = 0, expense = 0;

  const filter = document.querySelector("input[name='filter']:checked").value;

  entries.forEach((entry, i) => {
    const { description, amount, category } = entry;
    if (filter === "income" && amount < 0) return;
    if (filter === "expense" && amount > 0) return;

    const li = document.createElement("li");
    li.className = "flex justify-between items-center py-2";
    li.innerHTML = `
      <div>
        <p class="font-medium">${description} (${category})</p>
        <p class="text-sm text-gray-500">₹${amount}</p>
      </div>
      <div class="space-x-2">
        <button onclick="editEntry(${i})" class="text-blue-500 text-sm">Edit</button>
        <button onclick="deleteEntry(${i})" class="text-red-500 text-sm">Delete</button>
      </div>`;
    entryList.appendChild(li);

    amount > 0 ? income += amount : expense += Math.abs(amount);
  });

  incomeDisplay.textContent = `₹${income}`;
  expenseDisplay.textContent = `₹${expense}`;
  balanceDisplay.textContent = `₹${income - expense}`;

  updateChart();
}

function addOrUpdateEntry() {
  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;

  if (!description || isNaN(amount)) return alert("Please enter valid data");

  const newEntry = { description, amount, category };

  if (editingIndex !== null) {
    entries[editingIndex] = newEntry;
  } else {
    entries.push(newEntry);
  }

  updateLocalStorage();
  render();
  clearInputs();
}

function editEntry(index) {
  const entry = entries[index];
  descriptionInput.value = entry.description;
  amountInput.value = entry.amount;
  categoryInput.value = entry.category;
  editingIndex = index;
}

function deleteEntry(index) {
  if (confirm("Are you sure?")) {
    entries.splice(index, 1);
    updateLocalStorage();
    render();
  }
}

function downloadCSV() {
  const rows = [["Description", "Amount", "Category"], ...entries.map(e => [e.description, e.amount, e.category])];
  const csvContent = rows.map(e => e.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "income_expense_data.csv";
  a.click();
}

function toggleDarkMode() {
  document.documentElement.classList.toggle("dark");
  // Optional: persist theme using localStorage
  const isDark = document.documentElement.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
  }
});

//function toggleDarkMode() {
 // document.body.classList.toggle("dark");
//}

// Chart logic
let chart;
function updateChart() {
  const expenseData = entries.filter(e => e.amount < 0);
  const categorySums = {};
  expenseData.forEach(e => {
    categorySums[e.category] = (categorySums[e.category] || 0) + Math.abs(e.amount);
  });

  const labels = Object.keys(categorySums);
  const data = Object.values(categorySums);

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels,
      datasets: [{
        label: "Expenses by Category",
        data,
        backgroundColor: ["#f87171", "#60a5fa", "#fbbf24", "#34d399", "#c084fc", "#f472b6", "#94a3b8"]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

addBtn.onclick = addOrUpdateEntry;
resetBtn.onclick = clearInputs;
darkToggle.onclick = toggleDarkMode;
csvBtn.onclick = downloadCSV;
document.querySelectorAll("input[name='filter']").forEach(r => r.addEventListener("change", render));

render();
