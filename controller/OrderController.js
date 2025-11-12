const OrderController = {
  orders: [],
  currentOrder: null,

  init() {
    this.loadOrders();
    this.bindEvents();
  },

  loadOrders() {
    const saved = localStorage.getItem("pos_orders");
    this.orders = saved ? JSON.parse(saved) : [];
  },

  saveOrders() {
    localStorage.setItem("pos_orders", JSON.stringify(this.orders));
  },

  bindEvents() {
    document.getElementById("btn-add-item").onclick = () => this.addItem();
    document.getElementById("btn-place-order").onclick = () => this.placeOrder();
    document.getElementById("btn-clear-order").onclick = () => this.clearOrder();
    document.getElementById("btn-new-order").onclick = () => this.initForm();
  },

  initForm() {
    this.currentOrder = {
      id: "ORD-" + Date.now(),
      customerId: "",
      items: [],
      date: new Date().toISOString().split("T")[0],
      total: 0,
    };

    document.getElementById("order-id").value = this.currentOrder.id;
    this.populateCustomers();
    this.populateItems();
    this.refreshItemsList();
    this.updateTotals();
    document.getElementById("order-confirmation").style.display = "none";

    document.getElementById("order-customer").onchange = (e) => {
      this.currentOrder.customerId = e.target.value;
    };
  },

  populateCustomers() {
    const select = document.getElementById("order-customer");
    select.innerHTML = '<option value="">Select a customer</option>';
    CustomerController.customers.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.name} (${c.id})`;
      select.appendChild(opt);
    });
  },

  populateItems() {
    const select = document.getElementById("order-item");
    select.innerHTML = '<option value="">Select an item</option>';
    ItemController.getAvailableItems().forEach(item => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = `${item.name} - Rs.${item.price.toFixed(2)} (${item.quantity} left)`;
      select.appendChild(opt);
    });
  },

  addItem() {
    const itemId = document.getElementById("order-item").value;
    const qty = parseInt(document.getElementById("order-item-quantity").value);

    if (!itemId || qty < 1) return alert("Select item and valid quantity");

    const item = ItemController.items.find(i => i.id === itemId);
    if (qty > item.quantity) return alert(`Only ${item.quantity} available`);

    const existing = this.currentOrder.items.find(i => i.id === itemId);
    if (existing) {
      existing.quantity += qty;
    } else {
      this.currentOrder.items.push({ ...item, quantity: qty });
    }

    this.refreshItemsList();
    this.updateTotals();
    document.getElementById("order-item").value = "";
    document.getElementById("order-item-quantity").value = 1;
  },

  refreshItemsList() {
    const container = document.getElementById("order-items-list");
    container.innerHTML = this.currentOrder.items.length === 0
      ? '<p class="text-muted">No items added</p>'
      : "";

    this.currentOrder.items.forEach((item, i) => {
      const div = document.createElement("div");
      div.className = "order-item-row row align-items-center";
      div.innerHTML = `
        <div class="col-md-4">${item.name}</div>
        <div class="col-md-2 item-price">Rs.${item.price.toFixed(2)}</div>
        <div class="col-md-2">
          <input type="number" class="form-control quantity-input" value="${item.quantity}" min="1" data-index="${i}">
        </div>
        <div class="col-md-2 subtotal">Rs.${(item.price * item.quantity).toFixed(2)}</div>
        <div class="col-md-2">
          <button class="btn btn-sm btn-danger remove-item" data-index="${i}">Remove</button>
        </div>
      `;
      container.appendChild(div);
    });

    container.querySelectorAll(".quantity-input").forEach(input => {
      input.onchange = (e) => {
        const idx = e.target.dataset.index;
        const newQty = parseInt(e.target.value);
        if (newQty < 1) return e.target.value = this.currentOrder.items[idx].quantity;
        this.currentOrder.items[idx].quantity = newQty;
        this.refreshItemsList();
        this.updateTotals();
      };
    });

    container.querySelectorAll(".remove-item").forEach(btn => {
      btn.onclick = () => {
        this.currentOrder.items.splice(btn.dataset.index, 1);
        this.refreshItemsList();
        this.updateTotals();
      };
    });
  },

  updateTotals() {
    const total = this.currentOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    this.currentOrder.total = total;
    document.getElementById("order-subtotal").textContent = total.toFixed(2);
    document.getElementById("order-total").textContent = total.toFixed(2);
  },

  placeOrder() {
    if (!this.currentOrder.customerId) return alert("Select a customer");
    if (this.currentOrder.items.length === 0) return alert("Add at least one item");

    ItemController.updateStock(this.currentOrder.items);
    this.orders.push({ ...this.currentOrder });
    this.saveOrders();
    this.showConfirmation();
  },

  showConfirmation() {
    const customer = CustomerController.customers.find(c => c.id === this.currentOrder.customerId);
    let html = `
      <p><strong>Order ID:</strong> ${this.currentOrder.id}</p>
      <p><strong>Customer:</strong> ${customer?.name || "N/A"}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      <ul>
    `;
    this.currentOrder.items.forEach(item => {
      html += `<li>${item.name} x ${item.quantity} = Rs.${(item.price * item.quantity).toFixed(2)}</li>`;
    });
    html += `</ul><p><strong>Total: Rs.${this.currentOrder.total.toFixed(2)}</strong></p>`;
    document.getElementById("order-confirmation-details").innerHTML = html;
    document.getElementById("order-confirmation").style.display = "block";
  },

  clearOrder() {
    if (confirm("Clear current order?")) this.initForm();
  },

  refreshHistory() {
    const tbody = document.getElementById("order-history-body");
    tbody.innerHTML = this.orders.length === 0
      ? '<tr><td colspan="6" class="text-center">No orders</td></tr>'
      : "";

    [...this.orders].sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(order => {
      const customer = CustomerController.customers.find(c => c.id === order.customerId);
      const items = order.items.map(i => `${i.name} (${i.quantity})`).join("<br>");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${order.id}</td>
        <td>${customer?.name || "Unknown"}</td>
        <td>${order.date}</td>
        <td>${items}</td>
        <td>Rs.${order.total.toFixed(2)}</td>
        <td><button class="btn btn-sm btn-info view-order" data-id="${order.id}">View</button></td>
      `;
      tbody.appendChild(tr);
    });

    document.querySelectorAll(".view-order").forEach(btn => {
      btn.onclick = () => this.showOrderDetails(btn.dataset.id);
    });
  },

  showOrderDetails(id) {
    const order = this.orders.find(o => o.id === id);
    if (!order) return;

    const customer = CustomerController.customers.find(c => c.id === order.customerId);
    let table = `<table class="table table-sm"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead><tbody>`;
    order.items.forEach(item => {
      table += `<tr><td>${item.name}</td><td>Rs.${item.price.toFixed(2)}</td><td>${item.quantity}</td><td>Rs.${(item.price * item.quantity).toFixed(2)}</td></tr>`;
    });
    table += `</tbody><tfoot><tr><td colspan="3"><strong>Total</strong></td><td><strong>Rs.${order.total.toFixed(2)}</strong></td></tr></tfoot></table>`;

    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Order ${order.id}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p><strong>Customer:</strong> ${customer?.name || "N/A"}</p>
            <p><strong>Date:</strong> ${order.date}</p>
            ${table}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    modal.addEventListener("hidden.bs.modal", () => modal.remove());
  },
};