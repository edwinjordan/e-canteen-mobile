# E-Canteen Ionic Application

Aplikasi kasir E-Canteen berbasis Ionic React yang terintegrasi dengan API backend.

## 📱 Fitur Aplikasi

### ✅ Sudah Diimplementasikan

1. **Authentication**
   - Login kasir dengan email & password
   - JWT token management
   - Protected routes dengan authentication guard

2. **Dashboard**
   - Total penjualan (all-time)
   - Total transaksi
   - Total pelanggan
   - Grafik penjualan bulanan
   - Top 10 produk terlaris
   - Pull to refresh

3. **POS (Point of Sale)**
   - Tampilan produk grid
   - Keranjang belanja
   - Perhitungan subtotal, total, dan kembalian
   - Proses transaksi
   - Validasi pembayaran

4. **Riwayat Transaksi**
   - Daftar semua transaksi
   - Detail transaksi (invoice, tanggal, total)
   - Status transaksi
   - Pull to refresh

5. **Navigasi**
   - Bottom tab navigation
   - 3 tab utama: Dashboard, Kasir, Riwayat
   - Auto redirect berdasarkan status login

## 🗂️ Struktur Folder

```
src/
├── components/          # Reusable components
│   ├── StatCard.tsx    # Card untuk statistik
│   ├── ProductCard.tsx # Card untuk produk
│   └── *.css
├── pages/              # Halaman aplikasi
│   ├── Login.tsx       # Halaman login
│   ├── Dashboard.tsx   # Halaman dashboard
│   ├── POS.tsx         # Halaman kasir/POS
│   ├── TransactionHistory.tsx
│   └── *.css
├── services/           # API services
│   ├── api.ts          # Base API configuration
│   ├── authService.ts  # Authentication service
│   ├── dashboardService.ts
│   └── transactionService.ts
├── utils/              # Utility functions
│   └── helpers.ts      # Helper functions
├── theme/              # Ionic theme
│   └── variables.css
├── App.tsx             # Main app component
└── main.tsx            # Entry point
```

## 🔧 Konfigurasi

### API Configuration

Edit `src/services/api.ts` untuk mengubah base URL:

```typescript
const API_BASE_URL = 'http://127.0.0.1:3000/api';
```

### Environment

Untuk production, buat file `.env`:

```
VITE_API_BASE_URL=https://your-api-domain.com/api
```

## 🚀 Menjalankan Aplikasi

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

### Build

```bash
# Build for production
npm run build
```

### Mobile (Capacitor)

```bash
# Add platform
npx cap add android
npx cap add ios

# Sync web assets to native projects
npx cap sync

# Open in native IDE
npx cap open android
npx cap open ios
```

## 📝 Cara Menggunakan

### 1. Login

- Buka aplikasi
- Masukkan email dan password kasir
- Klik tombol "Login"
- Aplikasi akan redirect ke Dashboard jika berhasil

### 2. Dashboard

- Lihat statistik penjualan
- Scroll untuk melihat grafik bulanan
- Lihat daftar produk terlaris
- Pull to refresh untuk update data

### 3. POS/Kasir

- Pilih produk dari grid untuk menambahkan ke keranjang
- Atur quantity dengan tombol +/-
- Hapus item dengan tombol trash
- Masukkan jumlah uang yang diterima
- Klik "Proses Transaksi" untuk checkout

### 4. Riwayat Transaksi

- Lihat semua transaksi yang telah dilakukan
- Pull to refresh untuk update data

## 🔐 Authentication Flow

1. User login → Token disimpan di localStorage
2. Setiap request API menggunakan Bearer token
3. Protected routes mengecek token di localStorage
4. Logout → Token dihapus dari localStorage

## 📊 API Integration

Aplikasi ini menggunakan API dari dokumentasi `API_ROUTES_DOCUMENTATION.md`:

- **POST** `/api/kasir/login` - Login kasir
- **PUT** `/api/kasir/logout` - Logout kasir
- **GET** `/api/verify-token` - Verifikasi token
- **GET** `/api/dashboard/stats` - Statistik dashboard
- **POST** `/api/kasir/transaction` - Buat transaksi baru
- **GET** `/api/transaction` - Daftar transaksi
- **GET** `/api/kasir/transaction/{id}` - Detail transaksi

## 🎨 Customization

### Tema

Edit `src/theme/variables.css` untuk mengubah warna dan tema aplikasi.

### Komponen

Semua komponen menggunakan Ionic React components untuk konsistensi UI/UX.

## 📦 Dependencies

- **@ionic/react** - Ionic framework untuk React
- **react-router-dom** - Routing
- **ionicons** - Icon library

## 🐛 Troubleshooting

### CORS Error

Pastikan backend API mengizinkan CORS dari domain frontend.

### Token Invalid

Logout dan login kembali untuk mendapatkan token baru.

### API Connection Error

Periksa URL API di `src/services/api.ts` dan pastikan backend berjalan.

## 📱 Screenshots

(Tambahkan screenshots aplikasi di sini)

## 👨‍💻 Development Notes

- Semua state management menggunakan React hooks (useState, useEffect)
- Error handling dengan try-catch dan toast notifications
- Responsive design untuk mobile dan desktop
- Pull to refresh di setiap halaman data

## 🔄 Next Steps (Future Improvements)

1. Implementasi product management dari API
2. Tambah fitur search & filter
3. Print receipt
4. Offline mode dengan sync
5. Push notifications
6. Dark mode toggle
7. Multi-language support
8. Analytics & reporting

## 📄 License

Private - E-Canteen Development Team

---

**Last Updated:** November 20, 2025
