const CustomerController = {
  customers: [],

  init() {
    this.loadSampleData();
    this.bindEvents();
  },

  loadSampleData() {
    this.customers = [
      { id: "C001", name: "Daham", address: "Hikkaduwa", salary: "1000" },
      { id: "C002", name: "Nayoshi", address: "Galle", salary: "1000" },
      { id: "C003", name: "Sunil", address: "Ampara", salary: "1000" },
    ];
  },

  bindEvents() {
    document.getElementById("btn-customer-modal-open").onclick = () =>
      this.openModal();
    document.getElementById("btn-customer-save").onclick = () => this.save();
  },

  openModal(index = null) {
    const modal = new bootstrap.Modal(
      document.getElementById("customer-form-modal")
    );
    document.getElementById("customer-modal-title").textContent =
      index === null ? "Add Customer" : "Edit Customer";
    document.getElementById("edit-index").value = index ?? "";

    if (index === null) {
      [
        "customer-id",
        "customer-name",
        "customer-address",
        "customer-salary",
      ].forEach((id) => {
        document.getElementById(id).value = "";
      });
    } else {
      const c = this.customers[index];
      document.getElementById("customer-id").value = c.id;
      document.getElementById("customer-name").value = c.name;
      document.getElementById("customer-address").value = c.address;
      document.getElementById("customer-salary").value = c.salary;
    }
    modal.show();
  },

  save() {
    const index = document.getElementById("edit-index").value;
    const customer = {
      id: document.getElementById("customer-id").value.trim(),
      name: document.getElementById("customer-name").value.trim(),
      address: document.getElementById("customer-address").value.trim(),
      salary: document.getElementById("customer-salary").value.trim(),
    };

    if (
      !customer.id ||
      !customer.name ||
      !customer.address ||
      !customer.salary
    ) {
      alert("All fields required!");
      return;
    }

    if (index === "") {
      this.customers.push(customer);
    } else {
      this.customers[index] = customer;
    }

    this.refresh();
    bootstrap.Modal.getInstance(
      document.getElementById("customer-form-modal")
    ).hide();
  },

  refresh() {
    const tbody = document.getElementById("customer-table-body");
    tbody.innerHTML = "";
    this.customers.forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.id}</td>
        <td>${c.name}</td>
        <td>${c.address}</td>
        <td>Rs.${parseFloat(c.salary).toFixed(2)}</td>
        <td>
          <button class="btn btn-sm btn-warning edit-customer" data-index="${i}">Edit</button>
          <button class="btn btn-sm btn-danger delete-customer" data-index="${i}">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.querySelectorAll(".edit-customer").forEach((btn) => {
      btn.onclick = () => this.openModal(btn.dataset.index);
    });

    document.querySelectorAll(".delete-customer").forEach((btn) => {
      btn.onclick = () => {
        if (confirm("Delete this customer?")) {
          this.customers.splice(btn.dataset.index, 1);
          this.refresh();
        }
      };
    });
  },
};
