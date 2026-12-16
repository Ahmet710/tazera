# 🍏 TAZERA (v1.5)

**TAZERA**, evsel ortamlarda gıda stoklarını ve son tüketim tarihlerini takip ederek gıda israfını azaltmaya yardımcı olan, istemci taraflı bir web uygulamasıdır.

## ✨ Öne Çıkan Özellikler (v1.5)

- **Kontrol Paneli (`index.html`):** Toplam aktif ürün, kritik/yaklaşan son tarihli ürün ve israf özet kartları ile yaklaşan ürünlerin listesi.
- **Dinamik Tazelik Çubukları:** Kalan gün sayısına göre yeşil, sarı-turuncu, kırmızı ve süresi geçmiş/son gün uyarılarına dönüşen görsel göstergeler.
- **STT & TETT ve Saklama Alanları:** Ürünleri *Son Tüketim Tarihi (STT)* veya *Tavsiye Edilen Tüketim Tarihi (TETT)* ve *Buzdolabı*, *Dondurucu*, *Kiler* saklama alanlarına göre takip etme.
- **Ürün Ekleme ve Düzenleme (`urun_ekle.html`):** Yeni ürün kaydı, mevcut tarihe ekleme yapan hızlı tarih butonları (`+3 Gün`, `+7 Gün`, `+1 Ay`) ve `?id=...` parametresiyle kayıt güncelleme.
- **Filtreleme, Arama ve Yedekleme (`urunler.html`):** Canlı arama, saklama yeri ve durum (`active`, `consumed`, `wasted`) filtreleri, tüketim/israf işaretleme, israf geri alma ve `.json` formatında yedek indirme/yükleme.
- **Stok ve İsraf Analizi (`stoklar.html`):** Aynı addaki aktif ürünleri birleştiren akordeon parti stok tablosu ve israf olan ürünlerin listesi.
- **Logo ve Sekme İkonu:** `js/assets/img/tazera_logo.png` görseli ile marka ve favicon entegrasyonu.

## 🛠️ Kullanılan Teknolojiler

- **HTML5 & CSS3** (Duyarlı arayüz ve özel stil kuralları)
- **Bootstrap 5.3** (Grid sistemi, kartlar, tablolar ve arayüz bileşenleri)
- **JavaScript (ES6+)** (Tarih/kalan gün hesaplama, filtreleme, durum yönetimi ve DOM/UI işlemleri)
- **Browser `LocalStorage` API** (`tazera_products` anahtarı ile yerel veri saklama ve JSON yedekleme)

## 📁 Proje Dosya Yapısı

```text
├── index.html
├── urunler.html
├── urun_ekle.html
├── stoklar.html
├── hakkinda.html
├── css/
│   └── style.css
└── js/
    ├── app.js
    ├── data.js
    ├── ui.js
    └── assets/
        └── img/
            └── tazera_logo.png
```

## 🚀 Çalıştırma ve GitHub / GitHub Pages ile Yayınlama

1. Depoyu bilgisayarınıza indirin veya klonlayın:
   ```bash
   git clone https://github.com/KULLANICI_ADI/tazera.git
   ```
2. Yerel bir geliştirme sunucusu üzerinden açın (örneğin VS Code Live Server veya Python ile):
   ```bash
   python -m http.server 5500
   ```
   Ardından tarayıcıda `http://localhost:5500/index.html` adresine gidin.
3. **GitHub Pages ile Yayınlamak İçin:**
   - Tüm dosyaları aynı klasör yapısını koruyarak GitHub deponuza gönderin.
   - GitHub'da **Settings > Pages** menüsünden **Branch** olarak `main` (veya ilgili dalı) ve klasör olarak `/(root)` seçip kaydedin.

## 💾 Veri Saklama ve Yedekleme Notu

- Veriler sunucu veya harici veritabanı yerine tarayıcının `LocalStorage` alanında (`tazera_products`) tutulur.
- Tarayıcı verileri temizlendiğinde veya farklı bir cihaza geçildiğinde verilerin korunması için `urunler.html` üzerindeki **Yedek İndir** özelliğiyle `.json` yedeği alabilir ve **Yedek Yükle** ile geri yükleyebilirsiniz.
