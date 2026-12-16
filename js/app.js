// TAZERA - Veri Mantığı ve LocalStorage Yönetimi
const STORAGE_KEY = "tazera_products";

// HTML karakterlerini güvenli hale getirir
function escapeHTML(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// 1. Verileri Çek
function getProducts() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        const defaults = typeof initialProducts !== "undefined" ? initialProducts : [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
        return defaults;
    }

    try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("LocalStorage verisi okunamadı:", err);
        return [];
    }
}

// 2. Verileri Kaydet
function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// 3. Yeni Ürün Ekle
function addProduct(newProduct) {
    const products = getProducts();
    products.push(newProduct);
    saveProducts(products);
}

// 4. Ürünü Güncelle
function updateProduct(updatedProduct) {
    const products = getProducts();
    const index = products.findIndex(p => String(p.id) === String(updatedProduct.id));
    if (index !== -1) {
        products[index] = { ...products[index], ...updatedProduct };
        saveProducts(products);
        return true;
    }
    return false;
}

// 5. Durum Değiştir (active, consumed, wasted)
function setProductStatus(id, newStatus) {
    const products = getProducts();
    const updated = products.map(item => {
        if (String(item.id) === String(id)) {
            return { ...item, status: newStatus };
        }
        return item;
    });
    saveProducts(updated);
}

// 6. Ürünü Tamamen Sil
function removeProductById(id) {
    const products = getProducts();
    const filtered = products.filter(item => String(item.id) !== String(id));
    saveProducts(filtered);
}

// 7. Kalan Gün Hesaplama
function calculateDaysLeft(expiryDateStr) {
    if (!expiryDateStr) return 999;

    let year, month, day;
    const trimmed = String(expiryDateStr).trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        [year, month, day] = trimmed.split("-").map(Number);
    } else if (/^\d{2}\.\d{2}\.\d{4}$/.test(trimmed)) {
        [day, month, year] = trimmed.split(".").map(Number);
    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
        [day, month, year] = trimmed.split("/").map(Number);
    } else {
        const parsed = new Date(trimmed);
        if (isNaN(parsed.getTime())) return 999;
        year = parsed.getFullYear();
        month = parsed.getMonth() + 1;
        day = parsed.getDate();
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(year, month - 1, day);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
