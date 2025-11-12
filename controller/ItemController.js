const ItemController = {
  items: [],

  init() {
    this.loadSampleData();
    this.bindEvents();
  },

  loadSampleData() {
    this.items = [
      { id: "I001", name: "GM-860 Gaming mouse", price: 400.0, quantity: 1000 },
      {
        id: "I002",
        name: "WH-100 Gaming headset",
        price: 500.0,
        quantity: 800,
      },
      {
        id: "I003",
        name: "SPX0923 Jedel RGB Keyboard",
        price: 1200.0,
        quantity: 500,
      },
    ];
  },

  bindEvents() {
    document.getElementById("btn-item-modal-open").onclick = () =>
      this.openModal();
    document.getElementById("btn-item-save").onclick = () => this.save();
  },

  openModal(index = null) {
    const modal = new bootstrap.Modal(
      document.getElementById("item-form-modal")
    );
    document.getElementById("item-modal-title").textContent =
      index === null ? "Add Item" : "Edit Item";
    document.getElementById("item-edit-index").value = index ?? "";

    if (index === null) {
      ["item-id", "item-name", "item-price", "item-quantity"].forEach((id) => {
        document.getElementById(id).value = "";
      });
    } else {
      const item = this.items[index];
      document.getElementById("item-id").value = item.id;
      document.getElementById("item-name").value = item.name;
      document.getElementById("item-price").value = item.price;
      document.getElementById("item-quantity").value = item.quantity;
    }
    modal.show();
  },

  save() {
    const index = document.getElementById("item-edit-index").value;
    const item = {
      id: document.getElementById("item-id").value.trim(),
      name: document.getElementById("item-name").value.trim(),
      price: parseFloat(document.getElementById("item-price").value),
      quantity: parseInt(document.getElementById("item-quantity").value),
    };

    if (!item.id || !item.name || isNaN(item.price) || isNaN(item.quantity)) {
      alert("All fields required and valid!");
      return;
    }

    if (index === "") {
      this.items.push(item);
    } else {
      this.items[index] = item;
    }

    this.refresh();
    bootstrap.Modal.getInstance(
      document.getElementById("item-form-modal")
    ).hide();
  },

  refresh() {
    const tbody = document.getElementById("item-table-body");
    tbody.innerHTML = "";
    this.items.forEach((item, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.id}</td>
        <td>${item.name}</td>
        <td>Rs.${item.price.toFixed(2)}</td>
        <td>${item.quantity}</td>
        <td>
          <button class="btn btn-sm btn-warning edit-item" data-index="${i}">Edit</button>
          <button class="btn btn-sm btn-danger delete-item" data-index="${i}">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.querySelectorAll(".edit-item").forEach((btn) => {
      btn.onclick = () => this.openModal(btn.dataset.index);
    });

    document.querySelectorAll(".delete-item").forEach((btn) => {
      btn.onclick = () => {
        if (confirm(`Delete ${this.items[btn.dataset.index].name}?`)) {
          this.items.splice(btn.dataset.index, 1);
          this.refresh();
        }
      };
    });
  },

  getAvailableItems() {
    return this.items.filter((i) => i.quantity > 0);
  },

  updateStock(orderItems) {
    orderItems.forEach((oi) => {
      const item = this.items.find((i) => i.id === oi.id);
      if (item) item.quantity -= oi.quantity;
    });
    this.refresh();
  },
};
