// controller/app.js
const POS = {
  custs: [],
  items: [],
  orders: [],
  cart: [],

  init() {
    // Login
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const user = document.getElementById("username").value.trim();
      const pass = document.getElementById("password").value;

      if (user === "admin" && pass === "1234") {
        document.getElementById("login-page").classList.remove("active");
        document.getElementById("app-container").style.display = "block";
        this.showPage("home"); // Auto-load Home
        this.setup();
      } else {
        document.getElementById("login-error").style.display = "block";
      }
    });

    // Logout
    document.getElementById("btn-logout").addEventListener("click", () => {
      document.getElementById("app-container").style.display = "none";
      document.getElementById("login-page").classList.add("active");
      document.getElementById("login-form").reset();
      document.getElementById("login-error").style.display = "none";
    });

    // Clear error on input
    ["username", "password"].forEach((id) => {
      document.getElementById(id).addEventListener("input", () => {
        document.getElementById("login-error").style.display = "none";
      });
    });
  },

  setup() {
    // Navigation
    document.querySelectorAll("[data-page]").forEach((el) => {
      el.addEventListener("click", () => {
        const page = el.getAttribute("data-page");
        this.showPage(page);
        if (page === "order") this.newOrder();
        if (page === "history") this.showHistory();
      });
    });

    // Modals
    document.getElementById("add-customer").onclick = () =>
      this.openCustModal();
    document.getElementById("add-item").onclick = () => this.openItemModal();

    // Load data
    this.custs = JSON.parse(localStorage.getItem("c") || "[]");
    this.items = JSON.parse(localStorage.getItem("i") || "[]");
    this.orders = JSON.parse(localStorage.getItem("o") || "[]");

    // Seed data
    if (this.custs.length === 0) {
      this.custs = [{ id: "C001", name: "Daham", addr: "Hikkaduwa" }];
    }
    if (this.items.length === 0) {
      this.items = [
        { id: "I001", name: "GM-860 Gaming mouse", price: 2100, qty: 50 },
      ];
    }

    this.save();
    this.showCusts();
    this.showItems();
  },

  showPage(id) {
    document
      .querySelectorAll(".page")
      .forEach((p) => p.classList.remove("active"));
    const page = document.getElementById(id);
    if (page) page.classList.add("active");
  },

  save() {
    localStorage.setItem("c", JSON.stringify(this.custs));
    localStorage.setItem("i", JSON.stringify(this.items));
    localStorage.setItem("o", JSON.stringify(this.orders));
  },

  // === CUSTOMERS ===
  openCustModal() {
    const modal = new bootstrap.Modal("#custModal");
    document.getElementById("c-id").value = this.generateId("C");
    document.getElementById("c-name").value = "";
    document.getElementById("c-addr").value = "";
    modal.show();
  },
  saveCust() {
    const id = document.getElementById("c-id").value.trim();
    const name = document.getElementById("c-name").value.trim();
    const addr = document.getElementById("c-addr").value.trim();
    if (!id || !name || !addr) return alert("Fill all fields");

    this.custs.push({ id, name, addr });
    this.save();
    this.showCusts();
    bootstrap.Modal.getInstance("#custModal").hide();
  },
  showCusts() {
    document.getElementById("customer-body").innerHTML = this.custs
      .map(
        (c, i) => `
      <tr>
        <td>${c.id}</td>
        <td>${c.name}</td>
        <td>${c.addr}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="POS.delCust(${i})">Delete</button>
        </td>
      </tr>
    `
      )
      .join("");
  },
  delCust(i) {
    if (confirm("Delete this customer?")) {
      this.custs.splice(i, 1);
      this.save();
      this.showCusts();
    }
  },

  // === ITEMS ===
  openItemModal() {
    const modal = new bootstrap.Modal("#itemModal");
    document.getElementById("i-id").value = this.generateId("I");
    document.getElementById("i-name").value = "";
    document.getElementById("i-price").value = "";
    document.getElementById("i-qty").value = "";
    modal.show();
  },
  saveItem() {
    const id = document.getElementById("i-id").value.trim();
    const name = document.getElementById("i-name").value.trim();
    const price = +document.getElementById("i-price").value;
    const qty = +document.getElementById("i-qty").value;
    if (!id || !name || isNaN(price) || isNaN(qty))
      return alert("Fill all fields");

    this.items.push({ id, name, price, qty });
    this.save();
    this.showItems();
    bootstrap.Modal.getInstance("#itemModal").hide();
  },
  showItems() {
    document.getElementById("item-body").innerHTML = this.items
      .map(
        (it, i) => `
      <tr>
        <td>${it.id}</td>
        <td>${it.name}</td>
        <td>Rs.${it.price}</td>
        <td>${it.qty}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="POS.delItem(${i})">Del</button>
        </td>
      </tr>
    `
      )
      .join("");
  },
  delItem(i) {
    if (confirm("Delete this item?")) {
      this.items.splice(i, 1);
      this.save();
      this.showItems();
    }
  },

  // === ORDER ===
  newOrder() {
    this.cart = [];
    document.getElementById("order-id").value = "ORD-" + Date.now();
    document.getElementById("total").textContent = "0.00";
    this.showCart();

    // Populate selects
    const custSel = document.getElementById("sel-customer");
    custSel.innerHTML =
      "<option>Select Customer</option>" +
      this.custs
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join("");

    const itemSel = document.getElementById("sel-item");
    itemSel.innerHTML =
      "<option>Select Item</option>" +
      this.items
        .map(
          (i) => `<option value="${i.id}">${i.name} (Rs.${i.price})</option>`
        )
        .join("");

    document.getElementById("add-to-cart").onclick = () => this.addCart();
    document.getElementById("place-order").onclick = () => this.placeOrder();
  },
  addCart() {
    const id = document.getElementById("sel-item").value;
    const qty = +document.getElementById("item-qty").value;
    if (!id || qty <= 0) return alert("Select item and valid qty");

    const item = this.items.find((i) => i.id === id);
    if (!item || qty > item.qty) return alert("Not enough stock");

    const existing = this.cart.find((c) => c.id === id);
    if (existing) existing.qty += qty;
    else this.cart.push({ id, name: item.name, price: item.price, qty });

    document.getElementById("item-qty").value = 1;
    this.showCart();
  },
  showCart() {
    const container = document.getElementById("cart-items");
    if (this.cart.length === 0) {
      container.innerHTML = "<p class='text-white'>Cart is empty</p>";
      return;
    }

    let total = 0;
    container.innerHTML = `
      <ul class="list-group mb-3">
        ${this.cart
          .map((c) => {
            const sub = c.price * c.qty;
            total += sub;
            return `<li class="list-group-item d-flex justify-content-between">
            ${c.name} x ${c.qty} <span>Rs.${sub.toFixed(2)}</span>
          </li>`;
          })
          .join("")}
      </ul>`;
    document.getElementById("total").textContent = total.toFixed(2);
  },
  placeOrder() {
    if (this.cart.length === 0) return alert("Cart is empty");
    if (!document.getElementById("sel-customer").value)
      return alert("Select a customer");

    // Deduct stock
    this.cart.forEach((c) => {
      const item = this.items.find((i) => i.id === c.id);
      item.qty -= c.qty;
    });

    // Save order
    const total = this.cart.reduce((s, c) => s + c.price * c.qty, 0);
    this.orders.push({
      id: document.getElementById("order-id").value,
      cust: document.getElementById("sel-customer").options[
        document.getElementById("sel-customer").selectedIndex
      ].text,
      date: new Date().toLocaleDateString(),
      total,
    });

    this.save();
    this.showItems();
    this.showHistory();
    alert("Order placed successfully!");
    this.newOrder();
  },

  showHistory() {
    document.getElementById("history-body").innerHTML = this.orders
      .map(
        (o) => `
      <tr>
        <td>${o.id}</td>
        <td>${o.cust}</td>
        <td>${o.date}</td>
        <td>Rs.${o.total.toFixed(2)}</td>
      </tr>
    `
      )
      .join("");
  },

  generateId(prefix) {
    const list = prefix === "C" ? this.custs : this.items;
    const last = list.length ? list[list.length - 1].id : `${prefix}000`;
    const num = parseInt(last.slice(prefix.length)) + 1;
    return `${prefix}${num.toString().padStart(3, "0")}`;
  },
};
