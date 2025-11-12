const IndexController = {
  init() {
    this.setupNavigation();
    this.showPage("home-page");
  },

  setupNavigation() {
    document.querySelectorAll("[data-target]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const target = el.getAttribute("data-target");
        this.showPage(target);
      });
    });
  },

  showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    // Initialize page-specific logic
    if (pageId === "customer-page") CustomerController.refresh();
    if (pageId === "item-page") ItemController.refresh();
    if (pageId === "order-page") OrderController.initForm();
    if (pageId === "order-history-page") OrderController.refreshHistory();
  },
};