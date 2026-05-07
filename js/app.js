/* =========================
   DOM ELEMENTS
========================= */

const exportCsvBtn = document.getElementById("exportCsvBtn");

const ticketForm = document.getElementById("ticketForm");

const ticketList = document.getElementById("ticketList");

const formMessage = document.getElementById("formMessage");

const totalTickets = document.getElementById("totalTickets");
const openTickets = document.getElementById("openTickets");
const inProgressTickets = document.getElementById("inProgressTickets");
const resolvedTickets = document.getElementById("resolvedTickets");

const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const searchInput = document.getElementById("searchInput");

const activityList = document.getElementById("activityList");

const editModal = document.getElementById("editModal");

const closeModalBtn = document.getElementById("closeModalBtn");

const editTicketForm = document.getElementById("editTicketForm");

/* =========================
   STATE
========================= */

let tickets =
  JSON.parse(localStorage.getItem("tickets")) || [];

let activityLog =
  JSON.parse(localStorage.getItem("activityLog")) || [];

let statusChart;
let priorityChart;

/* =========================
   MODAL EVENTS
========================= */

closeModalBtn.addEventListener("click", () => {
  editModal.classList.add("hidden");
});

/* =========================
   INITIAL LOAD
========================= */

renderTickets();

updateMetrics();

renderCharts();

renderActivityLog();

/* =========================
   FORM SUBMIT
========================= */

ticketForm.addEventListener("submit", function (event) {

  event.preventDefault();

  const title =
    document.getElementById("ticketTitle").value;

  const description =
    document.getElementById("ticketDescription").value;

  const category =
    document.getElementById("ticketCategory").value;

  const priority =
    document.getElementById("ticketPriority").value;

  const status =
    document.getElementById("ticketStatus").value;

  const assignedTo =
    document.getElementById("assignedTo").value;

  const newTicket = {

    id: Date.now(),

    title,
    description,
    category,
    priority,
    status,
    assignedTo,

    createdAt:
      new Date().toLocaleDateString(),
  };

  tickets.unshift(newTicket);

  addActivity(
    `Ticket "${title}" was created.`
  );

  saveTickets();

  renderTickets();

  updateMetrics();

  renderCharts();

  formMessage.textContent =
    "Ticket created successfully.";

  ticketForm.reset();

  setTimeout(() => {
    formMessage.textContent = "";
  }, 3000);
});

/* =========================
   SAVE TICKETS
========================= */

function saveTickets() {

  localStorage.setItem(
    "tickets",
    JSON.stringify(tickets)
  );
}

/* =========================
   SAVE ACTIVITY LOG
========================= */

function saveActivityLog() {

  localStorage.setItem(
    "activityLog",
    JSON.stringify(activityLog)
  );
}

/* =========================
   ADD ACTIVITY
========================= */

function addActivity(message) {

  const activity = {

    id: Date.now(),

    message,

    createdAt:
      new Date().toLocaleString(),
  };

  activityLog.unshift(activity);

  saveActivityLog();

  renderActivityLog();
}

/* =========================
   RENDER ACTIVITY LOG
========================= */

function renderActivityLog() {

  if (activityLog.length === 0) {

    activityList.innerHTML = `
      <div class="empty-state">
        <h3>No activity yet</h3>

        <p>
          Ticket events and updates will appear here.
        </p>
      </div>
    `;

    return;
  }

  activityList.innerHTML = "";

  activityLog.forEach(activity => {

    const activityItem =
      document.createElement("article");

    activityItem.classList.add("activity-item");

    activityItem.innerHTML = `
      <span class="activity-time">
        ${activity.createdAt}
      </span>

      <p class="activity-message">
        ${activity.message}
      </p>
    `;

    activityList.appendChild(activityItem);
  });
}

/* =========================
   RENDER TICKETS
========================= */

function renderTickets(filteredTickets = tickets) {

  if (filteredTickets.length === 0) {

    ticketList.innerHTML = `
      <div class="empty-state">
        <h3>No tickets found</h3>

        <p>
          No matching tickets available.
        </p>
      </div>
    `;

    return;
  }

  ticketList.innerHTML = "";

  filteredTickets.forEach((ticket) => {

    const ticketCard =
      document.createElement("article");

    ticketCard.classList.add("ticket-card");

    ticketCard.innerHTML = `
      <div class="ticket-top">

        <div>
          <h3 class="ticket-title">
            ${ticket.title}
          </h3>
        </div>

        <div class="ticket-badges">

          <span class="badge priority-${ticket.priority.toLowerCase()}">
            ${ticket.priority}
          </span>

          <span class="badge ${getStatusClass(ticket.status)}">
            ${ticket.status}
          </span>

        </div>

      </div>

      <p class="ticket-description">
        ${ticket.description}
      </p>

      <div class="ticket-meta">

        <span>
          <strong>Category:</strong>
          ${ticket.category}
        </span>

        <span>
          <strong>Assigned To:</strong>
          ${ticket.assignedTo}
        </span>

        <span>
          <strong>Created:</strong>
          ${ticket.createdAt}
        </span>

      </div>

      <div class="ticket-actions">

        <button 
          class="action-button progress-btn"
          onclick="openEditModal(${ticket.id})"
        >
          Edit
        </button>

        <button 
          class="action-button progress-btn"
          onclick="updateTicketStatus(${ticket.id}, 'In Progress')"
        >
          In Progress
        </button>

        <button 
          class="action-button resolve-btn"
          onclick="updateTicketStatus(${ticket.id}, 'Resolved')"
        >
          Resolve
        </button>

        <button 
          class="action-button delete-btn"
          onclick="deleteTicket(${ticket.id})"
        >
          Delete
        </button>

      </div>
    `;

    ticketList.appendChild(ticketCard);
  });
}

/* =========================
   UPDATE METRICS
========================= */

function updateMetrics() {

  totalTickets.textContent =
    tickets.length;

  openTickets.textContent =
    tickets.filter(
      ticket => ticket.status === "Open"
    ).length;

  inProgressTickets.textContent =
    tickets.filter(
      ticket => ticket.status === "In Progress"
    ).length;

  resolvedTickets.textContent =
    tickets.filter(
      ticket => ticket.status === "Resolved"
    ).length;
}

/* =========================
   DELETE TICKET
========================= */

function deleteTicket(id) {

  const deletedTicket =
    tickets.find(ticket => ticket.id === id);

  if (!deletedTicket) return;

  addActivity(
    `Ticket "${deletedTicket.title}" was deleted.`
  );

  tickets = tickets.filter(
    ticket => ticket.id !== id
  );

  saveTickets();

  renderTickets();

  updateMetrics();

  renderCharts();
}

/* =========================
   UPDATE STATUS
========================= */

function updateTicketStatus(id, newStatus) {

  tickets = tickets.map(ticket => {

    if (ticket.id === id) {

      const previousStatus = ticket.status;

      addActivity(
        `Ticket "${ticket.title}" moved from ${previousStatus} to ${newStatus}.`
      );

      return {
        ...ticket,
        status: newStatus,
      };
    }

    return ticket;
  });

  saveTickets();

  renderTickets();

  updateMetrics();

  renderCharts();
}

/* =========================
   STATUS CLASS
========================= */

function getStatusClass(status) {

  switch (status) {

    case "Open":
      return "status-open";

    case "In Progress":
      return "status-progress";

    case "Pending Info":
      return "status-pending";

    case "Resolved":
      return "status-resolved";

    case "Closed":
      return "status-closed";

    default:
      return "";
  }
}

/* =========================
   FILTERS
========================= */

statusFilter.addEventListener(
  "change",
  applyFilters
);

priorityFilter.addEventListener(
  "change",
  applyFilters
);

searchInput.addEventListener(
  "input",
  applyFilters
);

/* =========================
   APPLY FILTERS
========================= */

function applyFilters() {

  const selectedStatus =
    statusFilter.value;

  const selectedPriority =
    priorityFilter.value;

  const searchValue =
    searchInput.value.toLowerCase();

  let filteredTickets = [...tickets];

  if (selectedStatus !== "All") {

    filteredTickets =
      filteredTickets.filter(
        ticket =>
          ticket.status === selectedStatus
      );
  }

  if (selectedPriority !== "All") {

    filteredTickets =
      filteredTickets.filter(
        ticket =>
          ticket.priority === selectedPriority
      );
  }

  if (searchValue.trim() !== "") {

    filteredTickets =
      filteredTickets.filter(ticket => {

        return (
          ticket.title
            .toLowerCase()
            .includes(searchValue)
          ||
          ticket.description
            .toLowerCase()
            .includes(searchValue)
        );
      });
  }

  renderTickets(filteredTickets);
}

/* =========================
   RENDER CHARTS
========================= */

function renderCharts() {

  const statusData = {

    Open: 0,

    "In Progress": 0,

    "Pending Info": 0,

    Resolved: 0,

    Closed: 0,
  };

  const priorityData = {

    Low: 0,

    Medium: 0,

    High: 0,

    Critical: 0,
  };

  tickets.forEach(ticket => {

    if (
      statusData[ticket.status]
      !== undefined
    ) {
      statusData[ticket.status]++;
    }

    if (
      priorityData[ticket.priority]
      !== undefined
    ) {
      priorityData[ticket.priority]++;
    }
  });

  if (statusChart) {
    statusChart.destroy();
  }

  if (priorityChart) {
    priorityChart.destroy();
  }

  const statusCtx =
    document
      .getElementById("statusChart")
      .getContext("2d");

  statusChart = new Chart(statusCtx, {

    type: "doughnut",

    data: {

      labels:
        Object.keys(statusData),

      datasets: [{

        data:
          Object.values(statusData),

        backgroundColor: [
          "#3b82f6",
          "#a855f7",
          "#f59e0b",
          "#22c55e",
          "#64748b",
        ],

        borderWidth: 0,
      }],
    },

    options: {

      responsive: true,

      plugins: {

        legend: {

          labels: {
            color: "#f8fafc",
          },
        },
      },
    },
  });

  const priorityCtx =
    document
      .getElementById("priorityChart")
      .getContext("2d");

  priorityChart = new Chart(priorityCtx, {

    type: "bar",

    data: {

      labels:
        Object.keys(priorityData),

      datasets: [{

        label: "Tickets",

        data:
          Object.values(priorityData),

        backgroundColor: [
          "#3b82f6",
          "#f59e0b",
          "#ef4444",
          "#dc2626",
        ],

        borderRadius: 8,
      }],
    },

    options: {

      responsive: true,

      scales: {

        y: {

          beginAtZero: true,

          ticks: {
            color: "#cbd5e1",
          },

          grid: {
            color:
              "rgba(255,255,255,0.05)",
          },
        },

        x: {

          ticks: {
            color: "#cbd5e1",
          },

          grid: {
            display: false,
          },
        },
      },

      plugins: {

        legend: {
          display: false,
        },
      },
    },
  });
}

/* =========================
   OPEN EDIT MODAL
========================= */

function openEditModal(id) {

  const ticket =
    tickets.find(
      ticket => ticket.id === id
    );

  if (!ticket) return;

  document.getElementById(
    "editTicketId"
  ).value = ticket.id;

  document.getElementById(
    "editTitle"
  ).value = ticket.title;

  document.getElementById(
    "editDescription"
  ).value = ticket.description;

  document.getElementById(
    "editCategory"
  ).value = ticket.category;

  document.getElementById(
    "editPriority"
  ).value = ticket.priority;

  document.getElementById(
    "editStatus"
  ).value = ticket.status;

  document.getElementById(
    "editAssignedTo"
  ).value = ticket.assignedTo;

  editModal.classList.remove("hidden");
}

/* =========================
   SAVE EDITED TICKET
========================= */

editTicketForm.addEventListener(
  "submit",
  function(event) {

    event.preventDefault();

    const id = Number(
      document.getElementById(
        "editTicketId"
      ).value
    );

    tickets = tickets.map(ticket => {

      if (ticket.id === id) {

        return {

          ...ticket,

          title:
            document.getElementById(
              "editTitle"
            ).value,

          description:
            document.getElementById(
              "editDescription"
            ).value,

          category:
            document.getElementById(
              "editCategory"
            ).value,

          priority:
            document.getElementById(
              "editPriority"
            ).value,

          status:
            document.getElementById(
              "editStatus"
            ).value,

          assignedTo:
            document.getElementById(
              "editAssignedTo"
            ).value,
        };
      }

      return ticket;
    });

    addActivity(
      `Ticket "${document.getElementById("editTitle").value}" was updated.`
    );

    saveTickets();

    renderTickets();

    updateMetrics();

    renderCharts();

    editModal.classList.add("hidden");
  }
);

/* =========================
   EXPORT CSV
========================= */

exportCsvBtn.addEventListener(
  "click",
  exportTicketsToCsv
);

function exportTicketsToCsv() {

  if (tickets.length === 0) {

    alert(
      "There are no tickets to export."
    );

    return;
  }

  const headers = [
    "ID",
    "Title",
    "Description",
    "Category",
    "Priority",
    "Status",
    "Assigned To",
    "Created At"
  ];

  const rows = tickets.map(ticket => [

    ticket.id,

    ticket.title,

    ticket.description,

    ticket.category,

    ticket.priority,

    ticket.status,

    ticket.assignedTo,

    ticket.createdAt
  ]);

  const csvContent = [

    headers,

    ...rows

  ]
    .map(row =>
      row
        .map(value =>
          `"${String(value).replaceAll('"', '""')}"`
        )
        .join(",")
    )
    .join("\n");

  const blob = new Blob(
    [csvContent],
    {
      type: "text/csv;charset=utf-8;"
    }
  );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    "operations_tickets.csv";

  link.click();

  URL.revokeObjectURL(url);
}