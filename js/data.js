// TAZERA - Varsayılan Örnek Gıda Verileri (v1.5)
// Bugünün tarihi (2026-12-16) baz alınarak farklı durum ve saklama alanlarını göstermek için hazırlanmıştır.
const initialProducts = [
    {
        id: "1",
        name: "Tam Yağlı Süt",
        category: "Süt Ürünleri",
        quantity: 1,
        unit: "Litre",
        storage: "Buzdolabı",
        dateType: "STT",
        expiryDate: "2026-12-19", // 3 gün kaldı (Kritik Kırmızı / Uyarı)
        status: "active",
        createdAt: "2026-12-14"
    },
    {
        id: "2",
        name: "Tam Yağlı Süt",
        category: "Süt Ürünleri",
        quantity: 2,
        unit: "Litre",
        storage: "Buzdolabı",
        dateType: "STT",
        expiryDate: "2026-12-23", // 7 gün kaldı (Akordeon çoklu parti testi için)
        status: "active",
        createdAt: "2026-12-16"
    },
    {
        id: "3",
        name: "Salkım Domates",
        category: "Meyve & Sebze",
        quantity: 2,
        unit: "Kilogram",
        storage: "Buzdolabı",
        dateType: "STT",
        expiryDate: "2026-12-26", // 10 gün kaldı (Sarı-Turuncu)
        status: "active",
        createdAt: "2026-12-15"
    },
    {
        id: "4",
        name: "Tavuk Göğsü",
        category: "Et & Balık",
        quantity: 500,
        unit: "Gram",
        storage: "Dondurucu",
        dateType: "STT",
        expiryDate: "2027-01-25", // 40 gün kaldı (Fıstık Yeşili)
        status: "active",
        createdAt: "2026-12-12"
    },
    {
        id: "5",
        name: "Kuru Fasulye",
        category: "Kuru Gıda",
        quantity: 2,
        unit: "Paket",
        storage: "Kiler",
        dateType: "TETT",
        expiryDate: "2027-05-15", // 150 gün kaldı (Canlı Yeşil)
        status: "active",
        createdAt: "2026-12-10"
    },
    {
        id: "6",
        name: "Tereyağı",
        category: "Süt Ürünleri",
        quantity: 500,
        unit: "Gram",
        storage: "Buzdolabı",
        dateType: "TETT",
        expiryDate: "2027-01-10",
        status: "consumed", // Tüketilenler sayacı ve filtresi için örnek
        createdAt: "2026-12-05"
    },
    {
        id: "7",
        name: "Makarna",
        category: "Kuru Gıda",
        quantity: 500,
        unit: "Gram",
        storage: "Kiler",
        dateType: "TETT",
        expiryDate: "2026-12-01",
        status: "wasted", // İsraf sayacı, israf filtresi ve israf tablosu için örnek
        createdAt: "2026-11-20"
    }
];
