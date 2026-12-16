// TAZERA - Arayüz (UI) Yönetimi ve Etkileşimler

document.addEventListener("DOMContentLoaded", () => {
    const path = window.location.pathname;

    if (path.includes("index.html") || path.endsWith("/")) {
        loadDashboard();
    } else if (path.includes("urunler.html")) {
        loadProductsPage();
    } else if (path.includes("urun_ekle.html")) {
        setupAddProductForm();
    } else if (path.includes("stoklar.html")) {
        loadAccordionStockTable();
        loadWastedStockTable();
    }
});

// 1. Dinamik Renk Geçişli Tazelik Çubuğu
function getExpiryProgressBar(p) {
    const days = calculateDaysLeft(p.expiryDate);

    let gradientStyle = "";
    let textColor = "";
    let textLabel = "";
    let percentage = Math.min(Math.max((days / 90) * 100, 10), 100);

    if (days > 60) {
        gradientStyle = "linear-gradient(90deg, #34d399 0%, #059669 100%)";
        textColor = "#059669";
        textLabel = `${days} gün kaldı`;
    } else if (days > 30 && days <= 60) {
        gradientStyle = "linear-gradient(90deg, #a3e635 0%, #16a34a 100%)";
        textColor = "#16a34a";
        textLabel = `${days} gün kaldı`;
    } else if (days > 7 && days <= 30) {
        gradientStyle = "linear-gradient(90deg, #facc15 0%, #ea580c 100%)";
        textColor = "#d97706";
        textLabel = `${days} gün kaldı`;
    } else if (days > 0 && days <= 7) {
        gradientStyle = "linear-gradient(90deg, #fb7185 0%, #e11d48 100%)";
        textColor = "#e11d48";
        textLabel = `⚠️ ${days} gün kaldı`;
    } else if (days === 0) {
        gradientStyle = "linear-gradient(90deg, #374151 0%, #111827 100%)";
        textColor = "#111827";
        percentage = 100;
        textLabel = "⚠️ Bugün Son Gün!";
    } else {
        gradientStyle = "linear-gradient(90deg, #1f2937 0%, #000000 100%)";
        textColor = "#000000";
        percentage = 100;
        textLabel = "❌ Süresi geçti!";
    }

    return `
        <div style='min-width: 150px;'>
            <div class='d-flex justify-content-between align-items-center mb-1'>
                <span class='fw-bold' style='font-size: 0.82rem; color: ${textColor} !important;'>
                    ${textLabel}
                </span>
            </div>
            <div class='progress' style='height: 8px; background-color: #e5e7eb !important; border-radius: 20px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);'>
                <div class='progress-bar' role='progressbar'
                     style='width: ${percentage}% !important; background: ${gradientStyle} !important; border-radius: 20px; transition: width 0.6s ease-in-out;'
                     aria-valuenow='${percentage}' aria-valuemin='0' aria-valuemax='100'>
                </div>
            </div>
        </div>
    `;
}

// 2. Kontrol Paneli
function loadDashboard() {
    const products = getProducts();
    const activeProducts = products.filter(p => !p.status || p.status === "active");

    let warningCount = 0;
    let fridgeCount = 0;

    activeProducts.forEach(p => {
        const days = calculateDaysLeft(p.expiryDate);
        if (days <= 3) warningCount++;
        if (p.storage && p.storage.toLowerCase().includes("buzdolabı")) fridgeCount++;
    });

    const consumedCount = products.filter(p => p.status === "consumed").length;
    const wastedCount = products.filter(p => p.status === "wasted").length;

    if (document.getElementById("total-count")) document.getElementById("total-count").textContent = activeProducts.length;
    if (document.getElementById("warning-count")) document.getElementById("warning-count").textContent = warningCount;
    if (document.getElementById("fridge-count")) document.getElementById("fridge-count").textContent = fridgeCount;
    if (document.getElementById("consumed-count")) document.getElementById("consumed-count").textContent = consumedCount;
    if (document.getElementById("wasted-count")) document.getElementById("wasted-count").textContent = wastedCount;

    const tableBody = document.getElementById("critical-table-body");
    if (!tableBody) return;

    const criticalProducts = activeProducts.filter(p => calculateDaysLeft(p.expiryDate) <= 30);

    if (criticalProducts.length === 0) {
        tableBody.innerHTML = `<tr><td colspan='5' class='text-center text-muted py-3'>Takip edilecek 30 günden az kalmış ürün bulunmuyor. 🎉</td></tr>`;
        return;
    }

    tableBody.innerHTML = criticalProducts.map(p => `
        <tr>
            <td class='fw-semibold'>${escapeHTML(p.name)} (${escapeHTML(p.quantity || 1)} ${escapeHTML(p.unit || "")})</td>
            <td><span class='badge bg-light text-dark border'>${escapeHTML(p.category || "Genel")}</span></td>
            <td>${escapeHTML(p.storage || "Belirtilmemiş")}</td>
            <td>${escapeHTML(p.expiryDate)}</td>
            <td>${getExpiryProgressBar(p)}</td>
        </tr>
    `).join("");
}

// 3. Ürünler Sayfası
function loadProductsPage() {
    renderProductTable(getProducts());

    const searchInput = document.getElementById("searchInput");
    if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = "true";
        searchInput.addEventListener("input", filterProducts);
    }

    const filterButtons = document.querySelectorAll("#filterBtnGroup button");
    filterButtons.forEach(btn => {
        if (btn.dataset.bound) return;
        btn.dataset.bound = "true";

        btn.addEventListener("click", (e) => {
            const clickedBtn = e.currentTarget;

            filterButtons.forEach(b => {
                b.classList.remove("active", "btn-success", "btn-secondary");
                b.classList.add("btn-outline-success");
            });

            clickedBtn.classList.remove("btn-outline-success");
            clickedBtn.classList.add("active");

            const filterType = clickedBtn.getAttribute("data-filter");
            if (filterType === "consumed" || filterType === "wasted") {
                clickedBtn.classList.add("btn-secondary");
            } else {
                clickedBtn.classList.add("btn-success");
            }

            filterProducts();
        });
    });
}

function renderProductTable(products) {
    const tbody = document.getElementById("product-list-body");
    if (!tbody) return;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan='7' class='text-center text-muted py-4'>Kayıtlı ürün bulunamadı.</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(p => {
        const isConsumed = p.status === "consumed";
        const isWasted = p.status === "wasted";

        const nextConsumeStatus = isConsumed ? "active" : "consumed";
        const consumeTitle = isConsumed ? "Aktif Et" : "Tükettim";
        const consumeIcon = isConsumed ? "↩️" : "✅";
        const consumeBtnClass = isConsumed ? "btn-outline-success" : "btn-success";

        const nextWasteStatus = isWasted ? "active" : "wasted";
        const wasteTitle = isWasted ? "İsrafı Geri Al" : "İsraf Oldu";
        const wasteIcon = isWasted ? "↩️" : "🗑️";
        const wasteBtnClass = isWasted ? "btn-warning text-dark" : "btn-outline-warning";

        let statusCell = getExpiryProgressBar(p);
        if (isConsumed) {
            statusCell = "<span class='badge bg-secondary'>✅ Tüketildi</span>";
        } else if (isWasted) {
            statusCell = "<span class='badge bg-danger'>🗑️ İsraf Oldu</span>";
        }

        const consumeButtonHtml = isWasted
            ? ""
            : `<button type='button' onclick="handleSetStatus('${escapeHTML(p.id)}', '${nextConsumeStatus}')" class='btn btn-sm ${consumeBtnClass} me-1' title='${consumeTitle}'>
                   ${consumeIcon}
               </button>`;

        return `
            <tr class='${isConsumed || isWasted ? "table-secondary text-muted" : ""}'>
                <td class='fw-semibold'>${escapeHTML(p.name)}</td>
                <td><span class='badge bg-light text-dark border'>${escapeHTML(p.category || "Genel")}</span></td>
                <td>${escapeHTML(p.quantity || 1)} ${escapeHTML(p.unit || "")}</td>
                <td>${escapeHTML(p.storage || "Belirtilmemiş")}</td>
                <td>${escapeHTML(p.expiryDate)} <small class='text-muted'>(${escapeHTML(p.dateType || "STT")})</small></td>
                <td>${statusCell}</td>
                <td class='text-end'>
                    ${consumeButtonHtml}
                    <button type='button' onclick="handleSetStatus('${escapeHTML(p.id)}', '${nextWasteStatus}')" class='btn btn-sm ${wasteBtnClass} me-1' title='${wasteTitle}'>
                        ${wasteIcon}
                    </button>
                    <a href='urun_ekle.html?id=${encodeURIComponent(p.id)}' class='btn btn-sm btn-outline-primary me-1' title='Düzenle'>
                        ✏️
                    </a>
                    <button type='button' onclick="handleDeleteProduct('${escapeHTML(p.id)}')" class='btn btn-sm btn-outline-danger' title='Sil'>
                        ❌
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function filterProducts() {
    const queryEl = document.getElementById("searchInput");
    const query = queryEl ? queryEl.value.toLowerCase().trim() : "";
    const activeBtn = document.querySelector("#filterBtnGroup .active");
    const filterValue = activeBtn ? activeBtn.getAttribute("data-filter") : "all";

    let products = getProducts();

    if (filterValue === "consumed") {
        products = products.filter(p => p.status === "consumed");
    } else if (filterValue === "wasted") {
        products = products.filter(p => p.status === "wasted");
    } else if (filterValue !== "all") {
        products = products.filter(p => p.storage === filterValue && (!p.status || p.status === "active"));
    }

    if (query) {
        products = products.filter(p => String(p.name || "").toLowerCase().includes(query));
    }

    renderProductTable(products);
}

function handleSetStatus(id, newStatus) {
    setProductStatus(id, newStatus);
    filterProducts();
}

function handleDeleteProduct(id) {
    if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
        removeProductById(id);
        filterProducts();
    }
}

// 4. Ürün Ekleme / Düzenleme Formu
function setupAddProductForm() {
    const form = document.getElementById("add-product-form") || document.getElementById("productForm") || document.querySelector("form");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const editId = params.get("id");
    const products = getProducts();
    const editingProduct = editId ? products.find(p => String(p.id) === String(editId)) : null;

    if (editingProduct) {
        const formTitle = document.getElementById("formTitle");
        const submitBtn = document.getElementById("submitBtn");

        if (formTitle) formTitle.textContent = "✏️ Ürünü Düzenle";
        if (submitBtn) submitBtn.textContent = "💾 Değişiklikleri Kaydet";
        document.title = "TAZERA - Ürünü Düzenle";

        if (document.getElementById("productName")) document.getElementById("productName").value = editingProduct.name || "";
        if (document.getElementById("category")) document.getElementById("category").value = editingProduct.category || "";
        if (document.getElementById("quantity")) document.getElementById("quantity").value = editingProduct.quantity ?? 1;
        if (document.getElementById("unit")) document.getElementById("unit").value = editingProduct.unit || "Adet";
        if (document.getElementById("expiryDate")) document.getElementById("expiryDate").value = editingProduct.expiryDate || "";

        if (editingProduct.storage) {
            const storageRadio = document.querySelector(`input[name="storage"][value="${editingProduct.storage}"]`);
            if (storageRadio) storageRadio.checked = true;
        }

        if (editingProduct.dateType) {
            const dateTypeRadio = document.querySelector(`input[name="dateType"][value="${editingProduct.dateType}"]`);
            if (dateTypeRadio) dateTypeRadio.checked = true;
        }
    }

    if (form.dataset.bound) return;
    form.dataset.bound = "true";

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const nameVal = document.getElementById("productName")?.value.trim() || "";
        const categoryVal = document.getElementById("category")?.value || "Genel";
        const quantityVal = parseFloat(document.getElementById("quantity")?.value) || 1;
        const unitVal = document.getElementById("unit")?.value || "Adet";
        const selectedStorage = document.querySelector('input[name="storage"]:checked')?.value || document.getElementById("storage")?.value || "Buzdolabı";
        const selectedDateType = document.querySelector('input[name="dateType"]:checked')?.value || document.getElementById("dateType")?.value || "STT";
        const expiryDateVal = document.getElementById("expiryDate")?.value || "";

        if (!nameVal || !expiryDateVal) {
            alert("Lütfen ürün adı ve tüketim tarihini girin.");
            return;
        }

        const currentList = getProducts();

        if (editingProduct) {
            const updatedList = currentList.map(p => {
                if (String(p.id) === String(editingProduct.id)) {
                    return {
                        ...p,
                        name: nameVal,
                        category: categoryVal,
                        quantity: quantityVal,
                        unit: unitVal,
                        storage: selectedStorage,
                        expiryDate: expiryDateVal,
                        dateType: selectedDateType
                    };
                }
                return p;
            });
            saveProducts(updatedList);
        } else {
            const todayStr = new Date().toISOString().split("T")[0];
            const newProduct = {
                id: Date.now().toString(),
                name: nameVal,
                category: categoryVal,
                quantity: quantityVal,
                unit: unitVal,
                storage: selectedStorage,
                expiryDate: expiryDateVal,
                dateType: selectedDateType,
                createdAt: todayStr,
                status: "active"
            };
            currentList.push(newProduct);
            saveProducts(currentList);
        }

        window.location.href = "urunler.html";
    });
}

// 5. Stok Analizi Akordeon Tablosu
function loadAccordionStockTable() {
    const tableBody = document.getElementById("stock-summary-body");
    if (!tableBody) return;

    const products = getProducts().filter(p => !p.status || p.status === "active");

    if (products.length === 0) {
        tableBody.innerHTML = `<tr><td colspan='6' class='text-center text-muted py-4'>Henüz kayıtlı ürün bulunmuyor.</td></tr>`;
        return;
    }

    const grouped = {};

    products.forEach(p => {
        const nameKey = String(p.name || "").trim().toLowerCase();

        if (!grouped[nameKey]) {
            grouped[nameKey] = {
                displayName: p.name,
                category: p.category || "Genel",
                unit: p.unit || "Adet",
                totalQuantity: 0,
                lastAdded: p.createdAt || p.expiryDate,
                entries: []
            };
        }

        const qty = parseFloat(p.quantity) || 1;
        grouped[nameKey].totalQuantity += qty;
        grouped[nameKey].entries.push(p);

        if (p.createdAt && p.createdAt > grouped[nameKey].lastAdded) {
            grouped[nameKey].lastAdded = p.createdAt;
        }
    });

    let htmlOutput = "";
    let index = 0;

    Object.keys(grouped).forEach(key => {
        const item = grouped[key];
        index++;
        const targetId = `collapse-stock-${index}`;

        htmlOutput += `
            <tr style='cursor: pointer;' data-bs-toggle='collapse' data-bs-target='#${targetId}' aria-expanded='false'>
                <td class='text-muted fw-bold text-center'>▼</td>
                <td class='fw-bold text-dark fs-6'>${escapeHTML(item.displayName)}</td>
                <td>
                    <span class='badge bg-success-subtle text-success border border-success-subtle fw-bold rounded-pill px-3 py-2'>
                        ${escapeHTML(item.totalQuantity)} ${escapeHTML(item.unit)}
                    </span>
                </td>
                <td><span class='badge bg-light text-dark border'>${escapeHTML(item.category)}</span></td>
                <td><small class='text-muted'>📅 ${escapeHTML(item.lastAdded)}</small></td>
                <td class='text-end'>
                    <button type='button' class='btn btn-sm btn-outline-success rounded-pill px-3'>
                        ${item.entries.length} Parti / Detay
                    </button>
                </td>
            </tr>
            <tr>
                <td colspan='6' class='p-0 border-0'>
                    <div id='${targetId}' class='collapse bg-light p-3 border-start border-4 border-success ms-3 my-2 rounded-3'>
                        <h6 class='fw-bold text-success mb-2'>📋 "${escapeHTML(item.displayName)}" Kayıt Geçmişi:</h6>
                        <div class='table-responsive'>
                            <table class='table table-sm bg-white rounded shadow-sm align-middle mb-0'>
                                <thead>
                                    <tr class='table-light text-muted small'>
                                        <th>Eklenme</th>
                                        <th>Saklama Alanı</th>
                                        <th>Miktar</th>
                                        <th>Son Tarih</th>
                                        <th>Kalan Süre</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${item.entries.map(e => `
                                        <tr>
                                            <td>${escapeHTML(e.createdAt || "-")}</td>
                                            <td>📍 ${escapeHTML(e.storage || "Kiler")}</td>
                                            <td><b>${escapeHTML(e.quantity || 1)} ${escapeHTML(e.unit || "")}</b></td>
                                            <td>${escapeHTML(e.expiryDate)}</td>
                                            <td>${getExpiryProgressBar(e)}</td>
                                        </tr>
                                    `).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </td>
            </tr>
        `;
    });
    tableBody.innerHTML = htmlOutput;
}

// 6. Hızlı Son Kullanma Tarihi Seçici
function setQuickExpiry(daysToAdd) {
    const dateInput = document.getElementById("expiryDate");
    if (!dateInput) return;

    let baseDate = new Date();
    if (dateInput.value) {
        const parts = dateInput.value.split("-").map(Number);
        if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
            baseDate = new Date(parts[0], parts[1] - 1, parts[2]);
        }
    }

    baseDate.setDate(baseDate.getDate() + Number(daysToAdd));

    const year = baseDate.getFullYear();
    const month = String(baseDate.getMonth() + 1).padStart(2, "0");
    const day = String(baseDate.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}

// 7. JSON Yedekleme ve Geri Yükleme
function exportBackupJSON() {
    const products = getProducts();
    const dataStr = JSON.stringify(products, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().split("T")[0];
    const link = document.createElement("a");
    link.href = url;
    link.download = `tazera-yedek-${today}.json`;
    link.click();

    URL.revokeObjectURL(url);
}

function importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (!Array.isArray(importedData)) {
                alert("Geçersiz yedek dosyası formatı!");
                return;
            }
            if (confirm(`${importedData.length} adet ürün kaydı yüklenecek ve mevcut listenin üzerine yazılacak. Onaylıyor musunuz?`)) {
                saveProducts(importedData);

                const path = window.location.pathname;
                if (path.includes("index.html") || path.endsWith("/")) {
                    loadDashboard();
                } else if (path.includes("stoklar.html")) {
                    loadAccordionStockTable();
                    loadWastedStockTable();
                } else {
                    filterProducts();
                }

                alert("Yedek başarıyla geri yüklendi! ✅");
            }
        } catch (err) {
            alert("Dosya okunurken hata oluştu. Lütfen geçerli bir .json dosyası seçin.");
        }
        event.target.value = "";
    };
    reader.readAsText(file);
}

// 8. İsraf Olan Ürünler Tablosu
function loadWastedStockTable() {
    const tbody = document.getElementById("wasted-stock-body");
    if (!tbody) return;

    const wastedProducts = getProducts().filter(p => p.status === "wasted");

    if (wastedProducts.length === 0) {
        tbody.innerHTML = `<tr><td colspan='5' class='text-center text-muted py-4'>Henüz israf olarak işaretlenmiş ürün bulunmuyor. 🌱</td></tr>`;
        return;
    }

    const groupedWasted = {};

    wastedProducts.forEach(p => {
        const nameKey = String(p.name || "").trim().toLowerCase();
        const qty = parseFloat(p.quantity) || 1;

        if (!groupedWasted[nameKey]) {
            groupedWasted[nameKey] = {
                displayName: p.name,
                category: p.category || "Genel",
                unit: p.unit || "Adet",
                totalQuantity: 0,
                storages: new Set(),
                latestExpiry: p.expiryDate || "-"
            };
        }

        groupedWasted[nameKey].totalQuantity += qty;
        if (p.storage) groupedWasted[nameKey].storages.add(p.storage);
        if (p.expiryDate && p.expiryDate > groupedWasted[nameKey].latestExpiry) {
            groupedWasted[nameKey].latestExpiry = p.expiryDate;
        }
    });

    tbody.innerHTML = Object.keys(groupedWasted).map(key => {
        const item = groupedWasted[key];
        const storageText = item.storages.size > 0 ? Array.from(item.storages).join(", ") : "Belirtilmemiş";

        return `
            <tr>
                <td class='fw-bold text-dark'>${escapeHTML(item.displayName)}</td>
                <td>
                    <span class='badge bg-danger-subtle text-danger border border-danger-subtle fw-bold rounded-pill px-3 py-2'>
                        ${escapeHTML(item.totalQuantity)} ${escapeHTML(item.unit)}
                    </span>
                </td>
                <td><span class='badge bg-light text-dark border'>${escapeHTML(item.category)}</span></td>
                <td>${escapeHTML(storageText)}</td>
                <td>${escapeHTML(item.latestExpiry)}</td>
            </tr>
        `;
    }).join("");
}
