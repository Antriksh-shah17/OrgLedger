import { authFetch, clearSession, getSession } from "./api.js";
import { loadCharts } from "./charts.js";

const messageEl = document.getElementById("dashboard-message");
const userMetaEl = document.getElementById("user-meta");
const createPanelEl = document.getElementById("create-panel");
const createUserPanelEl = document.getElementById("create-user-panel");
const incomeEl = document.getElementById("income-value");
const expenseEl = document.getElementById("expense-value");
const netEl = document.getElementById("net-value");
const gridMetaEl = document.getElementById("grid-meta");

const limitEl = document.getElementById("limit");
const searchEl = document.getElementById("search");
const typeEl = document.getElementById("type-filter");
const categoryEl = document.getElementById("category-filter");
const startDateEl = document.getElementById("start-date");
const endDateEl = document.getElementById("end-date");
const sortByEl = document.getElementById("sort-by");
const sortOrderEl = document.getElementById("sort-order");

const session = getSession();
if (!session?.token) {
  window.location.replace("/ui/login.html");
}

const user = session.user || {};
const isAdmin = user.role === "admin";
const isAnalyst = user.role === "analyst";
userMetaEl.textContent = `${user.name || "User"} (${user.role || "unknown"})`;

// Update dashboard title and description based on role
const titleEl = document.querySelector('.topbar h1');
const descEl = document.querySelector('.topbar .muted');

if (isAdmin) {
  titleEl.textContent = "OrgLedger ";
  descEl.textContent = "Admin transaction management and user operations";
} else if (isAnalyst) {
  titleEl.textContent = "OrgLedger ";
  descEl.textContent = "Financial analysis and reporting dashboard";
} else {
  titleEl.textContent = "OrgLedger";
  descEl.textContent = "Personal finance management";
}

if (isAdmin) {
  createPanelEl.classList.remove("hidden");
  if (createUserPanelEl) createUserPanelEl.classList.remove("hidden");
}

const moneyFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
});

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  year: "numeric",
  month: "short",
  day: "2-digit"
});

const state = {
  page: 1,
  pages: 1,
  total: 0,
  limit: Number(limitEl.value),
  sortBy: sortByEl.value,
  sortOrder: sortOrderEl.value
};

const setMessage = (text, isError = true) => {
  messageEl.textContent = text;
  messageEl.style.color = isError ? "#b91c1c" : "#0f766e";
};

const forceLogout = () => {
  clearSession();
  window.location.replace("/ui/login.html");
};

const handleApiError = (error) => {
  if (error.status === 401 || error.status === 403) {
    setMessage("Session expired or no access. Please login again.");
    setTimeout(forceLogout, 900);
    return;
  }
  setMessage(error.message || "Request failed");
};

const columnDefs = [
  {
    field: "date",
    headerName: "Date",
    flex: 1,
    valueFormatter: (params) => {
      if (!params.value) return "-";
      return dateFmt.format(new Date(params.value));
    }
  },
  ...(isAdmin || isAnalyst ? [{
    field: "userName",
    headerName: "User",
    flex: 1,
    valueGetter: (p) => p.data.userName || "Unknown"
  }] : []),
  { field: "type", headerName: "Type", flex: 1 },
  { field: "category", headerName: "Category", flex: 1.2 },
  {
    field: "amount",
    headerName: "Amount",
    flex: 1,
    valueFormatter: (params) => moneyFmt.format(params.value || 0)
  },
  { field: "notes", headerName: "Notes", flex: 1.7, valueGetter: (p) => p.data.notes || "-" },
  {
    headerName: "Actions",
    field: "_id",
    flex: 1.5,
    cellRenderer: (params) => {
      if (!isAdmin) return "<span class=\"muted\">Read-only</span>";

      const wrapper = document.createElement("div");
      wrapper.className = "action-btns";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openEditPrompt(params.data));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "danger";
      deleteBtn.addEventListener("click", () => deleteRecord(params.data));

      wrapper.append(editBtn, deleteBtn);
      return wrapper;
    }
  }
];

const gridOptions = {
  columnDefs,
  rowData: [],
  theme: "legacy",  // Use v32 CSS theming (ag-grid.css loaded in HTML)
  defaultColDef: {
    sortable: true,
    filter: true,
    resizable: true
  },
  animateRows: true,
  suppressMovableColumns: true
};

const gridEl = document.getElementById("transaction-grid");
const gridApi = agGrid.createGrid(gridEl, gridOptions);

const getQuery = () => {
  const params = new URLSearchParams();

  params.set("page", String(state.page));
  params.set("limit", String(state.limit));
  params.set("sortBy", state.sortBy);
  params.set("sortOrder", state.sortOrder);

  const search = searchEl.value.trim();
  const type = typeEl.value;
  const category = categoryEl.value.trim();
  const startDate = startDateEl.value;
  const endDate = endDateEl.value;

  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (category) params.set("category", category);
  if (startDate && endDate) {
    params.set("startDate", startDate);
    params.set("endDate", endDate);
  }

  return params.toString();
};

const loadSummary = async () => {
  try {
    const summary = await authFetch("/api/dashboard/summary");
    incomeEl.textContent = moneyFmt.format(summary.totalIncome || 0);
    expenseEl.textContent = moneyFmt.format(summary.totalExpense || 0);
    netEl.textContent = moneyFmt.format(summary.netBalance || 0);
  } catch (error) {
    incomeEl.textContent = "N/A";
    expenseEl.textContent = "N/A";
    netEl.textContent = "N/A";
    handleApiError(error);
  }
};

const loadRecords = async () => {
  try {
    const query = getQuery();
    const data = await authFetch(`/api/records?${query}`);

    state.total = data.total || 0;
    state.pages = data.pages || 1;

    // AG Grid v34 exposes the API from createGrid instead of agGrid.Grid.
    if (gridApi && typeof gridApi.setGridOption === "function") {
      gridApi.setGridOption("rowData", data.data || []);
    } else {
      console.warn("AG Grid API not ready, setting rowData directly");
      gridOptions.rowData = data.data || [];
    }
    gridMetaEl.textContent = `Page ${state.page} of ${state.pages} | ${state.total} records`;

    document.getElementById("prev-btn").disabled = state.page <= 1;
    document.getElementById("next-btn").disabled = state.page >= state.pages;
  } catch (error) {
    handleApiError(error);
  }
};

const refresh = async () => {
  setMessage("");
  await Promise.all([loadSummary(), loadRecords(), loadCharts(authFetch)]);
};

const deleteRecord = async (row) => {
  const ok = window.confirm("Delete this transaction?");
  if (!ok) return;

  try {
    await authFetch(`/api/records/${row._id}`, {
      method: "DELETE"
    });
    setMessage("Transaction deleted", false);
    await refresh();
  } catch (error) {
    handleApiError(error);
  }
};

const openEditPrompt = async (row) => {
  const amountValue = window.prompt("Amount", String(row.amount));
  if (!amountValue) return;

  const typeValue = window.prompt("Type (income/expense)", row.type);
  if (!typeValue) return;

  const categoryValue = window.prompt("Category", row.category);
  if (!categoryValue) return;

  const notesValue = window.prompt("Notes", row.notes || "") || "";

  const payload = {
    amount: Number(amountValue),
    type: typeValue,
    category: categoryValue,
    notes: notesValue
  };

  try {
    await authFetch(`/api/records/${row._id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    setMessage("Transaction updated", false);
    await refresh();
  } catch (error) {
    handleApiError(error);
  }
};

const createForm = document.getElementById("create-form");
if (createForm) {
  createForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      amount: Number(document.getElementById("amount").value),
      type: document.getElementById("record-type").value,
      category: document.getElementById("record-category").value.trim(),
      notes: document.getElementById("record-notes").value.trim()
    };

    try {
      await authFetch("/api/records", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      createForm.reset();
      setMessage("Transaction created", false);
      await refresh();
    } catch (error) {
      handleApiError(error);
    }
  });
}

const createUserForm = document.getElementById("create-user-form");
if (createUserForm) {
  createUserForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      name: document.getElementById("user-name").value.trim(),
      email: document.getElementById("user-email").value.trim(),
      password: document.getElementById("user-password").value,
      role: document.getElementById("user-role").value
    };

    try {
      await authFetch("/api/auth/create-user", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      createUserForm.reset();
      setMessage("User created successfully", false);
      await refresh();
    } catch (error) {
      handleApiError(error);
    }
  });
}

document.getElementById("logout-btn").addEventListener("click", () => {
  forceLogout();
});

document.getElementById("apply-filter-btn").addEventListener("click", async () => {
  state.page = 1;
  state.limit = Number(limitEl.value);
  state.sortBy = sortByEl.value;
  state.sortOrder = sortOrderEl.value;
  await loadRecords();
});

document.getElementById("prev-btn").addEventListener("click", async () => {
  if (state.page <= 1) return;
  state.page -= 1;
  await loadRecords();
});

document.getElementById("next-btn").addEventListener("click", async () => {
  if (state.page >= state.pages) return;
  state.page += 1;
  await loadRecords();
});

refresh();
