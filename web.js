
      // --- Initial State & Data ---
      let products = []; // Loaded from localStorage or defaults
      let currentSaleItems = []; // Loaded from localStorage or empty
      let salesHistory = []; // Loaded from localStorage or empty
      let currentSearch = ""; // Current search term
      const PLACEHOLDER_IMAGE =
        "https://placehold.co/300x180/e2e8f0/a0aec0?text=Dessert";
      const PLACEHOLDER_PREVIEW =
        "https://placehold.co/100x100/e2e8f0/a0aec0?text=Sin+Image";
      let activeDropdownMenu = null; // Tracks the currently open product actions dropdown
      // Chart instances (to manage updates/destruction)
      let dailySalesChartInstance = null;
      let productSalesChartInstance = null;
      // --- DOM Element References ---
      const productsGrid = document.getElementById("products-grid");
      const receiptItems = document.getElementById("receipt-items");
      const emptyReceipt = document.getElementById("empty-receipt");
      const totalElement = document.getElementById("total");
      const completeSaleBtn = document.getElementById("complete-sale");
      const cancelSaleBtn = document.getElementById("cancel-sale");
      const productSearch = document.getElementById("product-search");
      const toastElement = document.getElementById("toast");
      const toastMessage = document.querySelector(".toast-message");
      const toastIcon = document.querySelector(".toast-icon i");
      const toastClose = document.querySelector(".toast-close");
      const currentTimeElement = document.getElementById("current-time");
      const currentDateElement = document.getElementById("current-date");
      const customerNameInput = document.getElementById("customer-name");
      const addProductBtn = document.getElementById("add-product-btn");
      // Edit Modal Elements
      const editProductModal = document.getElementById("edit-product-modal");
      const editProductForm = document.getElementById("edit-product-form");
      const editImagePreview = document.getElementById("edit-image-preview");
      const editProductImageInput =
        document.getElementById("edit-product-image");
      const editNewImageUrlInput =
        document.getElementById("edit-new-image-url");
      // Add Product Modal Elements
      const addProductModal = document.getElementById("add-product-modal");
      const addProductForm = document.getElementById("add-product-form");
      const addImagePreview = document.getElementById("add-image-preview");
      const addProductImageInput = document.getElementById("add-product-image");
      const addNewImageUrlInput = document.getElementById("add-new-image-url");
      // Product Details Modal Elements
      const productDetailsModal = document.getElementById(
        "product-details-modal"
      );
      const productDetailsContent = document.getElementById(
        "product-details-content"
      );
      // View Switching Elements
      const posView = document.getElementById("pos-view");
      const reportsView = document.getElementById("reports-view");
      const posTabBtn = document.getElementById("pos-tab-btn");
      const reportsTabBtn = document.getElementById("reports-tab-btn");
      // Reports View Elements
      const startDateInput = document.getElementById("start-date");
      const endDateInput = document.getElementById("end-date");
      const filterSalesBtn = document.getElementById("filter-sales-btn");
      const clearFilterBtn = document.getElementById("clear-filter-btn");
      const reportsTableBody = document.getElementById("reports-table-body");
      const noSalesReportRow = document.getElementById("no-sales-report-row");
      const reportTotalSales = document.getElementById("report-total-sales");
      const reportNumSales = document.getElementById("report-num-sales");
      const reportTotalItems = document.getElementById("report-total-items");
      const dailySalesChartCanvas =
        document.getElementById("daily-sales-chart");
      const productSalesChartCanvas = document.getElementById(
        "product-sales-chart"
      );
      // --- Initialization ---
      document.addEventListener("DOMContentLoaded", () => {
    loadFromLocalStorage();

    const productImages = {
        1: "./images/web-chocolate-rum-cake-178-731x1024.webp",
        2: "./images/Strawberry-Swirl-Cheesecake-Recipe-7-Photo-Cookie-Dough-and-Oven-Mitt.jpg",
        3: "./images/Flan-1-768x1152.webp",
        4: "./images/Authentic-Tres-Leches-Cake-Recipe-Three-Milk-Cake-Salimas-Kitchen-89-2.webp",
        5: "./images/Gelatina-3.jpg",
        6: "./images/classic-cheesecake-recipe.webp",
        7: "./images/Tiramisu-9-1024x1536.webp",
        8: "./images/Carrot-cake-with-monchou-topping-960x960-c-default.jpg",
        9: "./images/mousse.webp",
        10: "./images/dairy-free-vanilla-ice-cream-8.webp"
    };
 
    products.forEach(product => {
        if (productImages[product.id] ) {
            product.imageUrl = productImages[product.id];
        }
    });

    saveToLocalStorage();
    renderProductsGrid();
        updateSaleDisplay(); // Update receipt based on loaded data
        setupEventListeners(); // Set up all event listeners
        updateClock(); // Initial clock update
        setInterval(updateClock, 1000); // Update clock every second
        // Set default dates for reports
        const today = new Date().toISOString().split("T")[0];
        startDateInput.value = today;
        endDateInput.value = today;
        renderReports(); // Initial render of reports (including charts)
      });
      // --- Event Handlers Setup ---
      function setupEventListeners() {
        // POS Buttons
        completeSaleBtn.addEventListener("click", completeSale);
        cancelSaleBtn.addEventListener("click", cancelSale);
        productSearch.addEventListener("input", handleSearch);
        addProductBtn.addEventListener("click", openAddModal);
        // Toast Close Button
        toastClose.addEventListener("click", hideToast);
        // Modal Forms & Image Previews
        if (editProductForm)
          editProductForm.addEventListener("submit", handleEditProductSubmit);
        if (addProductForm)
          addProductForm.addEventListener("submit", handleAddProductSubmit);
        if (editProductImageInput)
          editProductImageInput.addEventListener(
            "change",
            handleEditImagePreview
          );
        if (addProductImageInput)
          addProductImageInput.addEventListener(
            "change",
            handleAddImagePreview
          );
        // Tab Switching
        posTabBtn.addEventListener("click", () => switchView("pos"));
        reportsTabBtn.addEventListener("click", () => switchView("reports"));
        // Report Filters
        filterSalesBtn.addEventListener("click", renderReports);
        clearFilterBtn.addEventListener("click", () => {
          const today = new Date().toISOString().split("T")[0];
          startDateInput.value = today;
          endDateInput.value = today;
          renderReports(); // Re-render reports with default dates
        });
        // Global click listener to close product actions dropdown
        document.addEventListener("click", (event) => {
          if (
            activeDropdownMenu &&
            !activeDropdownMenu.contains(event.target) &&
            !event.target.closest(".product-actions-btn")
          ) {
            closeActiveDropdown();
          }
        });
      }
      // --- View Switching ---
      function switchView(viewName) {
        if (viewName === "pos") {
          posView.classList.remove("hidden");
          reportsView.classList.add("hidden");
          posTabBtn.classList.add("active");
          reportsTabBtn.classList.remove("active");
        } else if (viewName === "reports") {
          posView.classList.add("hidden");
          reportsView.classList.remove("hidden");
          posTabBtn.classList.remove("active");
          reportsTabBtn.classList.add("active");
          renderReports(); // Re-render reports when switching to this view
        }
      }
      // --- Product Rendering ---
      function renderProductsGrid() {
        if (!productsGrid) return; // Safety check
        productsGrid.innerHTML = ""; // Clear existing grid
        // Filter products based on search term
        const filteredProducts = products.filter((product) => {
          const searchTerm = currentSearch.toLowerCase().trim();
          return !searchTerm || product.name.toLowerCase().includes(searchTerm);
        });
        // Display message if no products found
        if (filteredProducts.length === 0) {
          productsGrid.innerHTML = `<div class="col-span-full py-12 text-center"><i class="fas fa-ice-cream text-5xl text-gray-300 mb-4"></i><p class="text-gray-500 text-lg">No desserts found.</p>${
            currentSearch
              ? '<p class="text-sm text-gray-400 mt-1">Try another search.</p>'
              : ""
          }</div>`;
          return;
        }
        // Create and append product cards
        filteredProducts.forEach((product) => {
          const productCard = document.createElement("div");
          // Base classes for the card
          productCard.className =
            "product-card bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col justify-between relative";
          // Listener to add product to sale when clicking card (excluding buttons)
          const addToSaleListener = (e) => {
            // Check if the click target is NOT the actions button, menu, or add button
            if (
              !e.target.closest(".product-actions-btn") &&
              !e.target.closest(".product-actions-menu") &&
              !e.target.closest(".add-to-sale-btn")
            ) {
              if (product.stock > 0) {
                addToSale(product.id);
              } else {
                showToast(`"${product.name}" It's out of stock.`, "warning");
              }
            }
          };
          // Determine image URL and alt text
          const imageUrl = product.imageUrl || PLACEHOLDER_IMAGE;
          const imageAlt = product.name || "Image de Dessert";
          // Construct card HTML
          productCard.innerHTML = `
                    <div class="absolute top-2 right-2 z-10">
                        <button onclick="toggleProductActions(event, ${
                          product.id
                        })" class="product-actions-btn" title="Acciones">
                            <i class="fas fa-ellipsis-v text-xs"></i>
                        </button>
                        <div id="actions-menu-${
                          product.id
                        }" class="product-actions-menu">
                            <button onclick="event.stopPropagation(); openEditModal(${
                              product.id
                            })">
                                <i class="fas fa-pencil-alt"></i> Edit
                            </button>
                            <button onclick="event.stopPropagation(); deleteProduct(${
                              product.id
                            })" class="delete-option">
                                <i class="fas fa-trash-alt"></i> Delete
                            </button>
                        </div>
                    </div>
                    <div class="product-image-container">
                        <img src="${imageUrl}" alt="${imageAlt}" class="product-image" onerror="this.onerror=null; this.src='${PLACEHOLDER_IMAGE}';">
                        <div class="stock-badge">${product.stock}</div>
                    </div>
                    <div class="product-content">
                        <h3 class="product-name font-medium text-gray-800">${
                          product.name
                        }</h3>
                        <div class="flex justify-between items-center mt-2">
                            ${
                              product.stock <= 5 && product.stock > 0
                                ? `<span class="badge bg-yellow-100 text-yellow-800">Low stock</span>`
                                : ""
                            }
                            ${
                              product.stock === 0
                                ? `<span class="badge bg-red-100 text-red-800">Out of stock.</span>`
                                : ""
                            }
                        </div>
                        <div class="product-price">
                            <span class="text-pink-600 font-bold text-base">$${product.price.toFixed(
                              2
                            )}</span>
                            <button onclick="event.stopPropagation(); if(${
                              product.stock > 0
                            }) { addToSale(${
            product.id
          }); } else { showToast('${
            product.name
          } It's out of stock.', 'warning'); }" class="add-to-sale-btn bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded text-xs font-semibold ${
            product.stock === 0 ? "opacity-50 cursor-not-allowed" : ""
          }" ${product.stock === 0 ? "disabled" : ""} title="Add al ticket">
                                Add
                            </button>
                        </div>
                    </div>
                `;
          // Add click listeners to image and content areas
          productCard
            .querySelector(".product-image-container")
            .addEventListener("click", addToSaleListener);
          productCard
            .querySelector(".product-content")
            .addEventListener("click", addToSaleListener);
          productsGrid.appendChild(productCard);
        });
      }
      // --- Product Actions Menu Logic ---
      function toggleProductActions(event, productId) {
        event.stopPropagation(); // Prevent card click listener
        const menu = document.getElementById(`actions-menu-${productId}`);
        if (!menu) return;
        // Close any other open menu first
        if (activeDropdownMenu && activeDropdownMenu !== menu) {
          closeActiveDropdown();
        }
        // Toggle the clicked menu
        if (menu.classList.contains("active")) {
          menu.classList.remove("active");
          activeDropdownMenu = null;
        } else {
          menu.classList.add("active");
          activeDropdownMenu = menu;
        }
      }
      function closeActiveDropdown() {
        if (activeDropdownMenu) {
          activeDropdownMenu.classList.remove("active");
          activeDropdownMenu = null;
        }
      }
      // --- Delete Product Logic ---
      function deleteProduct(productId) {
        closeActiveDropdown(); // Close the menu first
        const productIndex = products.findIndex((p) => p.id === productId);
        if (productIndex === -1) {
          showToast("Error: Producto no encontrado.", "error");
          return;
        }
        const productName = products[productIndex].name;
        // Confirmation dialog
        if (
          confirm(
            `Are you sure you want to delete "${productName}"? This action cannot be undone.`
          )
        ) {
          // Remove product from the main list
          products.splice(productIndex, 1);
          // Check if the product is in the current sale and remove it
          const itemInSaleIndex = currentSaleItems.findIndex(
            (item) => item.id === productId
          );
          if (itemInSaleIndex !== -1) {
            currentSaleItems.splice(itemInSaleIndex, 1);
            updateSaleDisplay(); // Update receipt view
            showToast(
              `"${productName}" Also removed from the current ticket.`,
              "info"
            );
          }
          renderProductsGrid(); // Re-render the product grid
          saveToLocalStorage(); // Persist changes
          showToast(`Product "${productName}" deleted.`, "success");
        }
      }
      // --- Sales Receipt Logic ---
      function addToSale(productId) {
        const product = products.find((p) => p.id === productId);
        if (!product) return; // Product not found
        // Check stock
        if (product.stock === 0) {
          showToast(`"${product.name}" It's out of stock.`, "warning");
          return;
        }
        const existingItem = currentSaleItems.find(
          (item) => item.id === productId
        );
        if (existingItem) {
          // Check if adding one more exceeds stock
          if (existingItem.quantity >= product.stock) {
            showToast("Not enough stock available.", "warning");
            return;
          }
          existingItem.quantity += 1; // Increment quantity
        } else {
          // Add new item to sale
          currentSaleItems.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          });
        }
        updateSaleDisplay(); // Update UI
        showToast(`${product.name} Added.`, "success");
        saveToLocalStorage(); // Persist changes
      }
      function removeFromSale(index) {
        if (index < 0 || index >= currentSaleItems.length) return; // Invalid index
        const removedItem = currentSaleItems[index];
        currentSaleItems.splice(index, 1); // Remove item
        updateSaleDisplay(); // Update UI
        showToast(`${removedItem.name} Deleted.`, "info");
        saveToLocalStorage(); // Persist changes
      }
      function adjustQuantity(index, change) {
        if (index < 0 || index >= currentSaleItems.length) return; // Invalid index
        const item = currentSaleItems[index];
        const product = products.find((p) => p.id === item.id);
        if (!product) return; // Should not happen, but safety check
        const newQuantity = item.quantity + change;
        // If quantity becomes 0 or less, remove the item
        if (newQuantity < 1) {
          removeFromSale(index);
          return;
        }
        // Check against stock
        if (newQuantity > product.stock) {
          showToast("There is insufficient stock available.", "warning");
          return;
        }
        item.quantity = newQuantity; // Update quantity
        updateSaleDisplay(); // Update UI
        saveToLocalStorage(); // Persist changes
      }
      function updateSaleDisplay() {
        if (!receiptItems || !emptyReceipt) return; // Safety check
        receiptItems.innerHTML = ""; // Clear current items
        if (currentSaleItems.length === 0) {
          // Show empty message and disable buttons
          emptyReceipt.style.display = "table-row";
          completeSaleBtn.disabled = true;
          cancelSaleBtn.disabled = true;
          completeSaleBtn.classList.add("disabled:opacity-50");
          cancelSaleBtn.classList.add("disabled:opacity-50");
        } else {
          // Hide empty message and enable buttons
          emptyReceipt.style.display = "none";
          completeSaleBtn.disabled = false;
          cancelSaleBtn.disabled = false;
          completeSaleBtn.classList.remove("disabled:opacity-50");
          cancelSaleBtn.classList.remove("disabled:opacity-50");
          // Render each item in the receipt
          currentSaleItems.forEach((item, index) => {
            const row = document.createElement("tr");
            row.className =
              "receipt-item hover:bg-gray-50 transition-colors duration-150";
            row.innerHTML = `
                        <td class="px-3 py-2 text-sm font-medium text-gray-800">${
                          item.name
                        }</td>
                        <td class="px-3 py-2 text-right text-sm text-gray-600">$${item.price.toFixed(
                          2
                        )}</td>
                        <td class="px-3 py-2 text-center">
                            <div class="flex items-center justify-center space-x-2">
                                <button onclick="adjustQuantity(${index}, -1)" class="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition" title="Disminuir cantidad"><i class="fas fa-minus text-xs w-3 h-3"></i></button>
                                <span class="text-sm font-medium w-4 text-center">${
                                  item.quantity
                                }</span>
                                <button onclick="adjustQuantity(${index}, 1)" class="text-green-500 hover:text-green-700 p-1 rounded-full hover:bg-green-100 transition" title="Aumentar cantidad"><i class="fas fa-plus text-xs w-3 h-3"></i></button>
                            </div>
                        </td>
                        <td class="px-3 py-2 text-right text-sm font-medium text-gray-900">$${(
                          item.price * item.quantity
                        ).toFixed(2)}</td>
                        <td class="px-3 py-2 text-right">
                            <button onclick="removeFromSale(${index})" class="text-gray-400 hover:text-red-600 px-2 transition" title="Delete producto"><i class="fas fa-trash-alt text-sm"></i></button>
                        </td>`;
            receiptItems.appendChild(row);
          });
        }
        updateTotals(); // Update the total amount display
      }
      function updateTotals() {
        if (!totalElement) return; // Safety check
        const total = currentSaleItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        totalElement.textContent = `$${total.toFixed(2)}`;
      }
      // --- Main Actions (Complete Sale, Cancel Sale) ---
      function completeSale() {
        if (currentSaleItems.length === 0) {
          showToast("El ticket está vacío.", "error");
          return;
        }
        const customer = customerNameInput.value.trim() || "General Customer";
        let stockSufficient = true;
        // Double-check stock before completing sale
        for (const item of currentSaleItems) {
          const product = products.find((p) => p.id === item.id);
          // If product doesn't exist or stock is insufficient
          if (!product || product.stock < item.quantity) {
            stockSufficient = false;
            showToast(
              `Stock insuficiente para ${item.name}. Sale Cancelled.`,
              "error"
            );
            // Optionally, re-render product grid to show updated stock if it changed elsewhere
            renderProductsGrid();
            break; // Stop checking
          }
        }
        if (!stockSufficient) return; // Don't proceed if stock is insufficient
        // Deduct stock for each item sold
        currentSaleItems.forEach((item) => {
          const productIndex = products.findIndex((p) => p.id === item.id);
          if (productIndex !== -1) {
            products[productIndex].stock -= item.quantity;
          }
        });
        // Calculate total and item count for the sale record
        const total = currentSaleItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        const itemCount = currentSaleItems.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        // Create a new sale record
        const newSale = {
          id: Date.now(), // Use timestamp as unique ID
          date: new Date().toISOString(), // Record date and time
          items: JSON.parse(JSON.stringify(currentSaleItems)), // Deep copy of items
          total,
          customer,
          itemCount, // Store total item count for easier reporting
        };
        salesHistory.push(newSale); // Add to sales history
        // Reset current sale
        currentSaleItems = [];
        customerNameInput.value = ""; // Clear customer name
        updateSaleDisplay(); // Update receipt UI
        renderProductsGrid(); // Update product grid to show new stock levels
        showToast(
          `Sales #${
            newSale.id
          } completed (${itemCount} Desserts) for $${total.toFixed(2)}`,
          "success"
        );
        saveToLocalStorage(); // Persist all changes (products, history, current sale)
      }
      function cancelSale() {
        if (currentSaleItems.length === 0) return; // Nothing to cancel
        // Confirmation dialog
        if (
          confirm(
            "Are you sure you want to cancel and clear the current ticket?"
          )
        ) {
          currentSaleItems = []; // Clear current sale items
          customerNameInput.value = ""; // Clear customer name
          updateSaleDisplay(); // Update receipt UI
          showToast("Ticket cancelled", "warning");
          saveToLocalStorage(); // Persist the empty current sale
        }
      }
      // --- Filtering and Searching ---
      function handleSearch(e) {
        currentSearch = e.target.value; // Update search term
        renderProductsGrid(); // Re-render products based on new search term
      }
      // --- Notifications (Toast Messages) ---
      let toastTimeout; // Stores the timeout ID for hiding the toast
      function showToast(message, type = "info") {
        if (!toastElement || !toastMessage || !toastIcon || !toastClose) return; // Safety check
        const toastContainer = toastElement.querySelector(".toast");
        const iconElement = toastIcon;
        // Reset classes and apply new ones based on type
        toastContainer.className =
          "toast bg-white border-l-4 px-6 py-4 shadow-lg rounded-lg flex items-center max-w-sm"; // Base classes
        iconElement.className = "fas text-xl"; // Base icon classes
        switch (type) {
          case "success":
            toastContainer.classList.add("border-green-500");
            iconElement.classList.add("fa-check-circle", "text-green-500");
            break;
          case "error":
            toastContainer.classList.add("border-red-500");
            iconElement.classList.add("fa-exclamation-circle", "text-red-500");
            break;
          case "warning":
            toastContainer.classList.add("border-yellow-500");
            iconElement.classList.add(
              "fa-exclamation-triangle",
              "text-yellow-500"
            );
            break;
          default: // 'info' or any other type
            toastContainer.classList.add("border-blue-500");
            iconElement.classList.add("fa-info-circle", "text-blue-500");
        }
        toastMessage.textContent = message; // Set the message text
        toastElement.classList.remove("hidden"); // Show the toast
        // Set a timeout to automatically hide the toast
        clearTimeout(toastTimeout); // Clear any existing timeout
        toastTimeout = setTimeout(hideToast, 3000); // Hide after 3 seconds
      }
      function hideToast() {
        if (toastElement) toastElement.classList.add("hidden");
      }
      // --- Clock and Date Update ---
      function updateClock() {
        if (!currentTimeElement || !currentDateElement) return; // Safety check
        const now = new Date();
        // Format time (e.g., 11:23:45 PM)
        const time = now.toLocaleTimeString("es-MX", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        // Format date (e.g., 16/04/2025)
        const date = now.toLocaleDateString("es-MX", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        currentTimeElement.textContent = time;
        currentDateElement.textContent = date;
      }
      // --- Product Editing (Modal Logic) ---
      function openEditModal(productId) {
        closeActiveDropdown(); // Close actions menu if open
        const product = products.find((p) => p.id === productId);
        if (!product || !editProductModal) return; // Safety checks
        // Populate modal fields with product data
        document.getElementById("edit-product-id").value = product.id;
        document.getElementById("edit-product-name").value = product.name;
        document.getElementById("edit-product-price").value =
          product.price.toFixed(2);
        document.getElementById("edit-product-stock").value = product.stock;
        editImagePreview.src = product.imageUrl || PLACEHOLDER_PREVIEW; // Show current image or placeholder
        editImagePreview.onerror = () => {
          editImagePreview.src = PLACEHOLDER_PREVIEW;
        }; // Fallback
        editProductImageInput.value = null; // Clear file input
        editNewImageUrlInput.value = ""; // Clear hidden input for new image URL
        editProductModal.classList.remove("hidden"); // Show the modal
      }
      function closeEditModal() {
        if (editProductModal) editProductModal.classList.add("hidden");
      }
      function handleEditImagePreview(event) {
        const file = event.target.files[0];
        if (file) {
          // Basic validation
          if (!file.type.startsWith("image/")) {
            showToast("Por favor, selecciona un archivo de Image.", "error");
            event.target.value = null;
            return;
          }
          if (file.size > 1 * 1024 * 1024) {
            showToast(
              "The image is too large (Máx. 1MB).",
              "warning"
            ); /* Allow but warn */
          }
          const reader = new FileReader();
          reader.onload = (e) => {
            // Update preview and hidden input with Data URL
            editImagePreview.src = e.target.result;
            editNewImageUrlInput.value = e.target.result;
          };
          reader.onerror = () => {
            showToast("Error al leer el archivo.", "error");
            editImagePreview.src = PLACEHOLDER_PREVIEW; // Reset preview on error
            editNewImageUrlInput.value = "";
          };
          reader.readAsDataURL(file); // Read file as Data URL
        }
      }
      function handleEditProductSubmit(event) {
        event.preventDefault(); // Prevent default form submission
        const idInput = document.getElementById("edit-product-id");
        const nameInput = document.getElementById("edit-product-name");
        const priceInput = document.getElementById("edit-product-price");
        const stockInput = document.getElementById("edit-product-stock");
        const newImageUrl = editNewImageUrlInput.value; // Get Data URL if new image was selected
        // Basic validation
        if (!idInput || !nameInput || !priceInput || !stockInput) {
          console.error("Edit form elements missing!");
          showToast("Error interno.", "error");
          return;
        }
        const id = parseInt(idInput.value);
        const name = nameInput.value.trim();
        const price = parseFloat(priceInput.value);
        const stock = parseInt(stockInput.value);
        // More robust validation
        if (
          !name ||
          isNaN(id) ||
          isNaN(price) ||
          price < 0 ||
          isNaN(stock) ||
          stock < 0 ||
          !Number.isInteger(stock)
        ) {
          showToast(
            "Verifica los campos ingresados. Nombre no puede estar vacío, PRICE y stock deben ser números no negativos (stock entero).",
            "error"
          );
          return;
        }
        const productIndex = products.findIndex((p) => p.id === id);
        if (productIndex === -1) {
          showToast("Error: Dessert no encontrado.", "error");
          return;
        }
        // Determine the final image URL (new one if provided, otherwise keep the old one)
        const finalImageUrl = newImageUrl || products[productIndex].imageUrl;
        // Update product data in the main array
        products[productIndex] = {
          ...products[productIndex],
          name,
          price,
          stock,
          imageUrl: finalImageUrl,
        };
        renderProductsGrid(); // Re-render product grid with updated info
        // Update the item if it's in the current sale
        const itemInSaleIndex = currentSaleItems.findIndex(
          (item) => item.id === id
        );
        if (itemInSaleIndex !== -1) {
          currentSaleItems[itemInSaleIndex].name = name; // Update name
          currentSaleItems[itemInSaleIndex].price = price; // Update price
          // Adjust quantity if it now exceeds the new stock level
          if (currentSaleItems[itemInSaleIndex].quantity > stock) {
            currentSaleItems[itemInSaleIndex].quantity = stock;
            if (stock === 0) {
              // Remove item if stock becomes 0
              currentSaleItems.splice(itemInSaleIndex, 1);
              showToast(
                `Stock for ${name} updated to 0, removed from the ticket.`,
                "warning"
              );
            } else {
              showToast(
                `Quantity of ${name} adjusted to ${stock} in the ticket due to updated stock.`,
                "warning"
              );
            }
          }
          updateSaleDisplay(); // Update the receipt UI
        }
        closeEditModal(); // Close the modal
        showToast(`Dessert "${name}" updated.`, "success");
        saveToLocalStorage(); // Persist changes
      }
      // --- Adding New Products (Modal Logic) ---
      function openAddModal() {
        if (!addProductModal || !addProductForm) return; // Safety check
        addProductForm.reset(); // Clear form fields
        addImagePreview.src = PLACEHOLDER_PREVIEW; // Reset image preview
        addProductImageInput.value = null; // Clear file input
        addNewImageUrlInput.value = ""; // Clear hidden input for image URL
        addProductModal.classList.remove("hidden"); // Show the modal
      }
      function closeAddModal() {
        if (addProductModal) addProductModal.classList.add("hidden");
      }
      function handleAddImagePreview(event) {
        // Similar logic to handleEditImagePreview
        const file = event.target.files[0];
        if (file) {
          if (!file.type.startsWith("image/")) {
            showToast("Select an image file.", "error");
            event.target.value = null;
            return;
          }
          if (file.size > 1 * 1024 * 1024) {
            showToast("Image very large (Máx. 1MB).", "warning");
          }
          const reader = new FileReader();
          reader.onload = (e) => {
            addImagePreview.src = e.target.result;
            addNewImageUrlInput.value = e.target.result;
          };
          reader.onerror = () => {
            showToast("Error reading file.", "error");
            addImagePreview.src = PLACEHOLDER_PREVIEW;
            addNewImageUrlInput.value = "";
          };
          reader.readAsDataURL(file);
        }
      }
      function handleAddProductSubmit(event) {
        event.preventDefault(); // Prevent default form submission
        const nameInput = document.getElementById("add-product-name");
        const priceInput = document.getElementById("add-product-price");
        const stockInput = document.getElementById("add-product-stock");
        const newImageUrl = addNewImageUrlInput.value; // Get Data URL if image was selected
        // Basic validation
        if (!nameInput || !priceInput || !stockInput) {
          console.error("Add form elements missing!");
          showToast("Error interno.", "error");
          return;
        }
        const name = nameInput.value.trim();
        const price = parseFloat(priceInput.value);
        const stock = parseInt(stockInput.value);
        // More robust validation
        if (
          !name ||
          isNaN(price) ||
          price < 0 ||
          isNaN(stock) ||
          stock < 0 ||
          !Number.isInteger(stock)
        ) {
          showToast(
            "Please check the entered fields. Name cannot be empty. PRICE and stock must be non-negative numbers (stock must be an integer).",
            "error"
          );
          return;
        }
        // Generate a new unique ID
        const newId =
          products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
        // Create the new product object
        const newProduct = {
          id: newId,
          name,
          price,
          stock,
          imageUrl: newImageUrl || null,
        };
        products.push(newProduct); // Add to the main products array
        renderProductsGrid(); // Update the product grid
        closeAddModal(); // Close the modal
        showToast(`Dessert "${name}" Added.`, "success");
        saveToLocalStorage(); // Persist the new product list
      }
      // --- Product Details Modal Logic (for Reports) ---
      function openProductDetailsModal(saleId) {
        if (!productDetailsModal || !productDetailsContent) return; // Safety check
        const sale = salesHistory.find((s) => s.id === saleId);
        if (!sale) return; // Sale not found
        // Generate HTML content for the modal
        productDetailsContent.innerHTML = `
                <div class="mb-4">
                    <h4 class="text-md font-semibold text-gray-800 mb-2">Sale Details #${
                      sale.id
                    }</h4>
                    <p class="text-sm text-gray-600">Date: ${new Date(
                      sale.date
                    ).toLocaleString("es-MX")}</p>
                    <p class="text-sm text-gray-600">Customer: ${
                      sale.customer
                    }</p>
                    <p class="text-sm text-gray-600">Total: <span class="font-medium text-green-600">$${sale.total.toFixed(
                      2
                    )}</span></p>
                </div>
                <div class="mb-4">
                    <h5 class="text-sm font-medium text-gray-700 mb-2">Products Sold:</h5>
                    <div class="product-details">
                        ${sale.items
                          .map(
                            (item) => `
                            <div class="product-detail-item">
                                <span class="product-detail-name">${
                                  item.name
                                }</span>
                                <div class="flex items-center space-x-4">
                                    <span class="product-detail-qty">${
                                      item.quantity
                                    } x $${item.price.toFixed(2)}</span>
                                    <span class="product-detail-price">$${(
                                      item.price * item.quantity
                                    ).toFixed(2)}</span>
                                </div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                </div>
            `;
        productDetailsModal.classList.remove("hidden"); // Show the modal
      }
      function closeProductDetailsModal() {
        if (productDetailsModal) productDetailsModal.classList.add("hidden");
      }
      // --- Reports Logic (Including Charts) ---
      function renderReports() {
        if (
          !reportsTableBody ||
          !noSalesReportRow ||
          !reportTotalSales ||
          !reportNumSales ||
          !reportTotalItems
        )
          return; // Safety check
        const startDate = startDateInput.value;
        const endDate = endDateInput.value;
        // Validate dates
        if (!startDate || !endDate) {
          showToast("Please select a start and end date.", "warning");
          return;
        }
        // Ensure correct time comparison (start of day for start date, end of day for end date)
        const startDateTime = new Date(startDate + "T00:00:00.000");
        const endDateTime = new Date(endDate + "T23:59:59.999");
        if (startDateTime > endDateTime) {
          showToast(
            "The Start Date cannot be later than the End Date.",
            "error"
          );
          return;
        }
        // Filter sales history based on selected date range
        const filteredSales = salesHistory.filter((sale) => {
          const saleDate = new Date(sale.date);
          return saleDate >= startDateTime && saleDate <= endDateTime;
        });
        // --- Render Sales Table ---
        reportsTableBody.innerHTML = ""; // Clear existing table rows
        let totalSalesValue = 0;
        let totalItemsSold = 0;
        if (filteredSales.length === 0) {
          noSalesReportRow.style.display = "table-row"; // Show 'no sales' message
        } else {
          noSalesReportRow.style.display = "none"; // Hide 'no sales' message
          // Populate table with filtered sales data
          filteredSales.forEach((sale) => {
            const row = document.createElement("tr");
            row.className = "hover:bg-gray-50"; // Add hover effect
            // Calculate item count (use stored value if available, otherwise sum items)
            const saleItemCount =
              sale.itemCount !== undefined
                ? sale.itemCount
                : sale.items.reduce((sum, item) => sum + item.quantity, 0);
            row.innerHTML = `
                        <td class="text-sm text-gray-900">${sale.id}</td>
                        <td class="text-sm text-gray-600">${new Date(
                          sale.date
                        ).toLocaleString("es-MX")}</td>
                        <td class="text-sm text-gray-700">${sale.customer}</td>
                        <td class="text-sm text-gray-700 text-center">${saleItemCount}</td>
                        <td class="text-sm font-medium text-gray-900 text-right">$${sale.total.toFixed(
                          2
                        )}</td>
                        <td class="text-sm text-right">
                            <button onclick="openProductDetailsModal(${
                              sale.id
                            })" class="text-blue-500 hover:text-blue-700 px-1 transition" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button onclick="deleteSale(${
                              sale.id
                            })" class="text-red-500 hover:text-red-700 px-1 transition" title="Delete Sale">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </td>
                    `;
            reportsTableBody.appendChild(row);
            // Accumulate totals for summary cards
            totalSalesValue += sale.total;
            totalItemsSold += saleItemCount;
          });
        }
        // Update summary cards
        reportTotalSales.textContent = `$${totalSalesValue.toFixed(2)}`;
        reportNumSales.textContent = filteredSales.length;
        reportTotalItems.textContent = totalItemsSold;
        // --- Render Charts ---
        renderCharts(filteredSales);
      }
      // --- Delete Sale Logic ---
      function deleteSale(saleId) {
        // Confirmation dialog
        if (
          confirm(
            `Are you sure you want to delete sale #${saleId}? This action cannot be undone and will NOT restore the stock of the products sold.`
          )
        ) {
          const saleIndex = salesHistory.findIndex(
            (sale) => sale.id === saleId
          );
          if (saleIndex !== -1) {
            // Note: This simple implementation does NOT restore stock levels.
            // Restoring stock would require iterating through sale.items and adding quantities back to the corresponding products.
            // For this example, we are only removing the sale record.
            salesHistory.splice(saleIndex, 1); // Remove the sale from history
            saveToLocalStorage(); // Persist the updated history
            renderReports(); // Re-render the reports table and charts
            showToast(`Sales #${saleId} Deleted.`, "success");
          } else {
            showToast("Error: Sale Not Found.", "error");
          }
        }
      }
      // --- Chart Rendering Logic ---
      function renderCharts(filteredSales) {
        if (
          !dailySalesChartCanvas ||
          !productSalesChartCanvas ||
          typeof Chart === "undefined"
        ) {
          console.warn("Chart canvas or Chart.js library not found.");
          return; // Exit if canvas or Chart.js is not available
        }
        // Destroy previous chart instances to prevent memory leaks and overlapping charts
        if (dailySalesChartInstance) {
          dailySalesChartInstance.destroy();
          dailySalesChartInstance = null;
        }
        if (productSalesChartInstance) {
          productSalesChartInstance.destroy();
          productSalesChartInstance = null;
        }
        // --- Prepare Data for Daily Sales Chart (Bar Chart) ---
        const salesByDate = {}; // { 'YYYY-MM-DD': totalSales }
        filteredSales.forEach((sale) => {
          const date = sale.date.split("T")[0]; // Get YYYY-MM-DD part
          salesByDate[date] = (salesByDate[date] || 0) + sale.total;
        });
        // Sort dates for the chart labels
        const sortedDates = Object.keys(salesByDate).sort();
        const dailyLabels = sortedDates.map((date) =>
          new Date(date + "T00:00:00").toLocaleDateString("es-MX", {
            day: "numeric",
            month: "short",
          })
        ); // Format date labels
        const dailyData = sortedDates.map((date) => salesByDate[date]);
        // Create Daily Sales Bar Chart
        if (dailyLabels.length > 0) {
          const dailySalesCtx = dailySalesChartCanvas.getContext("2d");
          dailySalesChartInstance = new Chart(dailySalesCtx, {
            type: "bar",
            data: {
              labels: dailyLabels,
              datasets: [
                {
                  label: "Total Sales ($)",
                  data: dailyData,
                  backgroundColor: "rgba(219, 39, 119, 0.6)", // Pink color with transparency
                  borderColor: "rgba(219, 39, 119, 1)", // Solid pink border
                  borderWidth: 1,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false, // Allow chart to fill container height
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: { callback: (value) => "$" + value.toFixed(2) },
                }, // Format Y-axis ticks as currency
                x: { grid: { display: false } }, // Hide vertical grid lines
              },
              plugins: { legend: { display: false } }, // Hide legend for single dataset
            },
          });
        } else {
          // Display message on the canvas if no data
          const ctx = dailySalesChartCanvas.getContext("2d");
          ctx.clearRect(
            0,
            0,
            dailySalesChartCanvas.width,
            dailySalesChartCanvas.height
          );
          ctx.textAlign = "center";
          ctx.fillStyle = "#6b7280"; // gray-500
          ctx.font = "14px sans-serif"; // Set a readable font size
          ctx.fillText(
            "There is no Daily Sales data to display.",
            dailySalesChartCanvas.width / 2,
            dailySalesChartCanvas.height / 2
          );
        }
        // --- Prepare Data for Product Sales Chart (Doughnut Chart) ---
        const productSalesCount = {}; // { productName: quantitySold }
        filteredSales.forEach((sale) => {
          sale.items.forEach((item) => {
            productSalesCount[item.name] =
              (productSalesCount[item.name] || 0) + item.quantity;
          });
        });
        const productLabels = Object.keys(productSalesCount);
        const productData = Object.values(productSalesCount);
        // Define a color palette for the doughnut chart
        const backgroundColors = [
          "#EC4899",
          "#D946EF",
          "#A855F7",
          "#8B5CF6",
          "#6366F1",
          "#3B82F6",
          "#0EA5E9",
          "#06B6D4",
          "#14B8A6",
          "#10B981",
          "#F59E0B",
          "#EF4444",
          "#84CC16",
          "#EAB308",
          "#F97316",
        ];
        const hoverBackgroundColors = backgroundColors.map(
          (color) => `${color}E6`
        ); // Add slight transparency on hover
        // Create Product Sales Doughnut Chart
        if (productLabels.length > 0) {
          const productSalesCtx = productSalesChartCanvas.getContext("2d");
          productSalesChartInstance = new Chart(productSalesCtx, {
            type: "doughnut",
            data: {
              labels: productLabels,
              datasets: [
                {
                  label: "Cantidad Vendida",
                  data: productData,
                  backgroundColor: backgroundColors.slice(
                    0,
                    productLabels.length
                  ), // Use colors from palette
                  hoverBackgroundColor: hoverBackgroundColors.slice(
                    0,
                    productLabels.length
                  ),
                  borderColor: "#ffffff", // White border between segments
                  borderWidth: 2,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "bottom", // Position legend below chart
                  labels: { boxWidth: 12, padding: 15 },
                },
                tooltip: {
                  callbacks: {
                    // Customize tooltip
                    label: function (context) {
                      let label = context.label || "";
                      if (label) {
                        label += ": ";
                      }
                      if (context.parsed !== null) {
                        label += context.parsed + " units"; // Add 'units'
                      }
                      return label;
                    },
                  },
                },
              },
            },
          });
        } else {
          // Display message on the canvas if no data
          const ctx = productSalesChartCanvas.getContext("2d");
          ctx.clearRect(
            0,
            0,
            productSalesChartCanvas.width,
            productSalesChartCanvas.height
          );
          ctx.textAlign = "center";
          ctx.fillStyle = "#6b7280"; // gray-500
          ctx.font = "14px sans-serif"; // Set a readable font size
          ctx.fillText(
            "No sold products data to display.",
            productSalesChartCanvas.width / 2,
            productSalesChartCanvas.height / 2
          );
        }
      }
      // --- Persistence (LocalStorage) ---
      function saveToLocalStorage() {
        try {
          localStorage.setItem("posProducts", JSON.stringify(products));
          localStorage.setItem(
            "posCurrentSale",
            JSON.stringify(currentSaleItems)
          );
          localStorage.setItem("posSalesHistory", JSON.stringify(salesHistory));
          localStorage.setItem("posCustomerName", customerNameInput.value);
        } catch (e) {
          console.error("Error saving to localStorage:", e);
          // Handle potential storage errors (e.g., QuotaExceededError)
          if (e.name === "QuotaExceededError") {
            showToast(
              "Error: Almacenamiento local lleno. No se pudieron guardar los cambios.",
              "error"
            );
          } else {
            showToast(
              "Error al guardar estado en almacenamiento local.",
              "error"
            );
          }
        }
      }
      function loadFromLocalStorage() {
        try {
          const storedProducts = localStorage.getItem("posProducts");
          const storedSale = localStorage.getItem("posCurrentSale");
          const storedHistory = localStorage.getItem("posSalesHistory");
          const storedCustomer = localStorage.getItem("posCustomerName");
          // Load products or use defaults
          if (storedProducts) {
            // Ensure IDs are integers after parsing
            products = JSON.parse(storedProducts).map((p) => ({
              ...p,
              id: parseInt(p.id, 10),
            }));
          } else {
            // Default product list if nothing is stored
            products = [
              {
                id: 1,
                name: "Chocolate Cake",
                price: 139.2,
                stock: 15,
                imageUrl: './images/web-chocolate-rum-cake-178-731x1024.webp',
              },
              {
                id: 2,
                name: "Strawberry Cheesecake",
                price: 110.78,
                stock: 10,
                imageUrl: './images/Strawberry-Swirl-Cheesecake-Recipe-7-Photo-Cookie-Dough-and-Oven-Mitt.jpg',
              },
              {
                id: 3,
                name: "Neapolitan Flan",
                price: 52.2,
                stock: 20,
                imageUrl: null,
              },
              {
                id: 4,
                name: "Three Milks Cake",
                price: 75.4,
                stock: 12,
                imageUrl: null,
              },
              {
                id: 5,
                name: "Mosaic Jelly",
                price: 40.6,
                stock: 25,
                imageUrl: 'images/Gelatina-3.jpg',
              },
              {
                id: 6,
                name: "Cheesecake",
                price: 63.8,
                stock: 18,
                imageUrl: null,
              },
              {
                id: 7,
                name: "Tiramisu",
                price: 98.6,
                stock: 8,
                imageUrl: null,
              },
              {
                id: 8,
                name: "Carrot Cake",
                price: 87.0,
                stock: 10,
                imageUrl: null,
              },
              {
                id: 9,
                name: "Chocolate Mousse",
                price: 58.0,
                stock: 15,
                imageUrl: null,
              },
              {
                id: 10,
                name: "Vanilla Ice Cream",
                price: 34.8,
                stock: 30,
                imageUrl: null,
              },
            ];
          }
          // Load current sale or initialize as empty
          if (storedSale) {
            // Ensure IDs are integers after parsing
            currentSaleItems = JSON.parse(storedSale).map((item) => ({
              ...item,
              id: parseInt(item.id, 10),
            }));
          } else {
            currentSaleItems = [];
          }
          // Load sales history or initialize as empty
          if (storedHistory) {
            salesHistory = JSON.parse(storedHistory);
          } else {
            salesHistory = [];
          }
          // Load customer name
          if (storedCustomer) {
            customerNameInput.value = storedCustomer;
          } else {
            customerNameInput.value = "";
          }
        } catch (e) {
          console.error("Error loading from localStorage:", e);
          showToast(
            "Could not load the previous state. Starting with default data.",
            "warning"
          );
          // Clear potentially corrupted storage and reset to defaults
          localStorage.clear();
          products = [
            // Reset to default products
            {
              id: 1,
              name: "Chocolate Cake",
              price: 139.2,
              stock: 15,
              imageUrl: './images/web-chocolate-rum-cake-178-731x1024.webp',
            },
            {
              id: 2,
              name: "Strawberry Cheesecake",
              price: 110.78,
              stock: 10,
              imageUrl: './images/Strawberry-Swirl-Cheesecake-Recipe-7-Photo-Cookie-Dough-and-Oven-Mitt.jpg',
            },
            {
              id: 3,
              name: "Neapolitan Flan",
              price: 52.2,
              stock: 20,
              imageUrl: null,
            },
            {
              id: 4,
              name: "Three Milks Cake",
              price: 75.4,
              stock: 12,
              imageUrl: null,
            },
            {
              id: 5,
              name: "Mosaic Jelly",
              price: 40.6,
              stock: 25,
              imageUrl: 'images/Gelatina-3.jpg',
            },
            {
              id: 6,
              name: "Cheesecake",
              price: 63.8,
              stock: 18,
              imageUrl: null,
            },
            { id: 7, name: "Tiramisu", price: 98.6, stock: 8, imageUrl: null },
            {
              id: 8,
              name: "Carrot Cake",
              price: 87.0,
              stock: 10,
              imageUrl: null,
            },
            {
              id: 9,
              name: "Chocolate Mousse",
              price: 58.0,
              stock: 15,
              imageUrl: null,
            },
            {
              id: 10,
              name: "Vanilla Ice Cream",
              price: 34.8,
              stock: 30,
              imageUrl: null,
            },
          ];
          currentSaleItems = [];
          salesHistory = [];
          customerNameInput.value = "";
          saveToLocalStorage(); // Attempt to save the default state
        }
      }
      // --- Make functions globally accessible (for inline HTML onclick handlers) ---
      window.addToSale = addToSale;
      window.removeFromSale = removeFromSale;
      window.adjustQuantity = adjustQuantity;
      window.openEditModal = openEditModal;
      window.closeEditModal = closeEditModal;
      window.openAddModal = openAddModal;
      window.closeAddModal = closeAddModal;
      window.toggleProductActions = toggleProductActions;
      window.deleteProduct = deleteProduct;
      window.openProductDetailsModal = openProductDetailsModal;
      window.closeProductDetailsModal = closeProductDetailsModal;
      window.deleteSale = deleteSale; // Make deleteSale globally accessible
    
