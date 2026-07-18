/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

let transactions = [];
const transaction = [];
const validTypes = ["income", "expense"];
const SAVED_EVENT = "saved-transaction";
const STORAGE_KEY = "EXPENSE_TRACKER_APPS";
const RENDER_EVENT = "transaction:updated";

document.addEventListener(SAVED_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

document.addEventListener(RENDER_EVENT, function () {
  refreshPanel();
});
document.addEventListener("DOMContentLoaded", function () {
  const transactionForm = document.getElementById("transactionForm");
  transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const transactionFormTitleInput = document.getElementById(
      "transactionFormTitleInput",
    ).value;
    if (!transactionFormTitleInput || transactionFormTitleInput.trim() === "") {
      alert("Judul tidak boleh kosong!");
      return;
    }

    const transactionFormAmountInput = Number(
      document.getElementById("transactionFormAmountInput").value,
    );
    if (
      !transactionFormAmountInput ||
      transactionFormAmountInput < 1 ||
      isNaN(transactionFormAmountInput)
    ) {
      alert("Nominal tidak valid!");
      return;
    }

    const transactionFormDateInput = document.getElementById(
      "transactionFormDateInput",
    ).value;
    if (!transactionFormDateInput || transactionFormDateInput.trim() === "") {
      alert("Tanggal tidak boleh kosong!");
      return;
    }

    const transactionFormTypeSelect = document.getElementById(
      "transactionFormTypeSelect",
    ).value;
    if (!validTypes.includes(transactionFormTypeSelect)) {
      alert("Tipe transaksi tidak valid!");
      return;
    }

    const submitButton = document.querySelector(
      '[data-testid="transactionFormSubmitButton"]',
    );
    if (submitButton.getAttribute("data-id") != null) {
      //console.log(submitButton.getAttribute("data-id"));
      const transactionData = transactions.find(
        (transaction) =>
          transaction.id === Number(submitButton.getAttribute("data-id")),
      );

      if (transactionData) {
        transactionData.title = transactionFormTitleInput;
        transactionData.amount = transactionFormAmountInput;
        transactionData.date = transactionFormDateInput;
        transactionData.type = transactionFormTypeSelect;
      }

      submitButton.removeAttribute("data-id");
      submitButton.innerText = "Simpan";
    } else {
      transactions.push({
        id: generateId(),
        title: transactionFormTitleInput,
        amount: transactionFormAmountInput,
        date: transactionFormDateInput,
        type: transactionFormTypeSelect,
      });
    }

    transactionForm.reset();
    saveData();
  });

  const searchTransactionForm = document.getElementById(
    "searchTransactionForm",
  );
  searchTransactionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const searchTransactionFormTitleInput = document.getElementById(
      "searchTransactionFormTitleInput",
    ).value;
    if (
      !searchTransactionFormTitleInput ||
      searchTransactionFormTitleInput.trim() == ""
    )
      renderExpenseIncome(transactions);

    renderExpenseIncome(searchTransaction(searchTransactionFormTitleInput));
  });

  if (checkForStorage()) {
    loadDataFromStorage();
  }
});

function renderExpenseIncome(transactions) {
  console.log("render");
  const incomeList = document.getElementById("incomeList");
  const expenseList = document.getElementById("expenseList");
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";
  if (transactions.length > 0) {
    for (const transaction of transactions) {
      const transactionItemTitle = document.createElement("h3");
      transactionItemTitle.setAttribute("data-testid", "transactionItemTitle");
      transactionItemTitle.innerText = transaction.title;

      const transactionItemAmount = document.createElement("p");
      transactionItemAmount.setAttribute(
        "data-testid",
        "transactionItemAmount",
      );
      transactionItemAmount.innerText =
        "Nominal: " + formatCurrency(transaction.amount);

      const transactionItemDate = document.createElement("p");
      transactionItemDate.setAttribute("data-testid", "transactionItemDate");
      transactionItemDate.innerText = "Tanggal: " + transaction.date;

      const transactionItemEditTypeButton = document.createElement("button");
      transactionItemEditTypeButton.setAttribute(
        "data-testid",
        "transactionItemEditTypeButton",
      );
      transactionItemEditTypeButton.classList.add(
        "tracker-transaction-list__edittype",
      );
      transactionItemEditTypeButton.addEventListener("click", function (event) {
        event.preventDefault();
        const transactionData = findTransaction(transaction.id);
        if (transactionData == null) return;
        transaction.type = transaction.type == "income" ? "expense" : "income";
        saveData();
      });
      transactionItemEditTypeButton.innerText = "Ubah TIpe";

      const transactionItemEditButton = document.createElement("button");
      transactionItemEditButton.setAttribute(
        "data-testid",
        "transactionItemEditButton",
      );
      transactionItemEditButton.classList.add("tracker-transaction-list__edit");
      transactionItemEditButton.addEventListener("click", function (event) {
        event.preventDefault();
        const transactionData = findTransaction(transaction.id);
        if (transactionData == null) return;

        document.getElementById("transactionFormTitleInput").value =
          transaction.title;
        document.getElementById("transactionFormAmountInput").value =
          transaction.amount;
        document.getElementById("transactionFormDateInput").value =
          transaction.date;
        document.getElementById("transactionFormTypeSelect").value =
          transaction.type;
        const submitButton = document.querySelector(
          '[data-testid="transactionFormSubmitButton"]',
        );
        submitButton.setAttribute("data-id", transaction.id);
        submitButton.innerText = "Edit";
      });
      transactionItemEditButton.innerText = "Edit";

      const transactionItemDeleteButton = document.createElement("button");
      transactionItemDeleteButton.setAttribute(
        "data-testid",
        "transactionItemDeleteButton",
      );
      transactionItemDeleteButton.classList.add(
        "tracker-transaction-list__delete",
      );
      transactionItemDeleteButton.addEventListener("click", function () {
        deleteTransaction(transaction.id);
      });
      transactionItemDeleteButton.innerText = "Hapus";

      const div = document.createElement("div");
      div.append(
        transactionItemEditButton,
        transactionItemEditTypeButton,
        transactionItemDeleteButton,
      );

      const transactionItemType = document.createElement("p");
      transactionItemType.setAttribute("data-testid", "transactionItemType");

      const transactionItem = document.createElement("div");
      transactionItem.setAttribute("data-testid", "transactionItem");

      if (transaction.type == "income") {
        transactionItemType.innerText = "Tipe: " + "Pemasukan";
        transactionItem.append(
          transactionItemTitle,
          transactionItemAmount,
          transactionItemDate,
          transactionItemType,
          div,
        );
        incomeList.append(transactionItem);
      } else {
        transactionItemType.innerText = "Tipe: " + "Pengeluaran";
        transactionItem.append(
          transactionItemTitle,
          transactionItemAmount,
          transactionItemDate,
          transactionItemType,
          div,
        );
        expenseList.append(transactionItem);
      }
    }
  } else {
    incomeList.innerHTML = "Data Kosong";
    expenseList.innerHTML = "Data Kosong";
  }
}

function generateId() {
  return +new Date();
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const transaction of data) {
      transactions.push(transaction);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}

function deleteTransaction(transactionId) {
  const transactionIndex = findTransactionIndex(transactionId);
  if (transactionIndex === -1) return;

  transactions.splice(transactionIndex, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function findTransactionIndex(transactionId) {
  for (const index in transactions) {
    if (transactions[index].id === transactionId) {
      return index;
    }
  }

  return -1;
}

function findTransaction(transactionId) {
  for (const transactionItem of transactions) {
    if (transactionItem.id == transactionId) return transactionItem;
  }
  return null;
}

function searchTransaction(keyword) {
  return transactions.filter((transaction) =>
    transaction.title.toLowerCase().includes(keyword.toLowerCase()),
  );
}

function refreshPanel() {
  renderExpenseIncome(transactions);

  const totalIncome = transactions.reduce((total, transaction) => {
    return transaction.type === "income" ? total + transaction.amount : total;
  }, 0);
  const totalExpense = transactions.reduce((total, transaction) => {
    return transaction.type === "expense" ? total + transaction.amount : total;
  }, 0);
  const balance = totalIncome - totalExpense;

  document.getElementById("balance-info").innerText = formatCurrency(balance);
  document.getElementById("income-info").innerText =
    formatCurrency(totalIncome);
  document.getElementById("expense-info").innerText =
    formatCurrency(totalExpense);
}

function checkForStorage() {
  return typeof Storage !== "undefined";
}

function saveData() {
  if (checkForStorage()) {
    const parsed = JSON.stringify(transactions);
    localStorage.setItem(STORAGE_KEY, parsed);
    //document.dispatchEvent(new Event(SAVED_EVENT));
    document.dispatchEvent(new Event(RENDER_EVENT));
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}
