# Missing API Endpoints

## 🔴 Critical Issue: Product Endpoints Not Implemented

### Problem
Halaman POS (Kasir) membutuhkan endpoint untuk mendapatkan daftar produk, tetapi backend **tidak menyediakan endpoint `/api/products`**.

### Current API Documentation
Berdasarkan `API_ROUTES_DOCUMENTATION.md` dan `ORDER_API.md`, backend hanya menyediakan:
- ✅ Authentication (`/api/kasir/login`, `/api/kasir/logout`)
- ✅ Dashboard Stats (`/api/dashboard/stats`)
- ✅ Transactions (`/api/kasir/transaction`)
- ✅ Orders (`/api/order`)
- ✅ Cart (`/api/cart`)

### Missing Endpoints

#### 1. Get All Products
```
GET /api/products
```

**Required Response:**
```json
{
  "error": false,
  "message": "Berhasil mengambil data produk",
  "data": [
    {
      "product_id": "PRD-001",
      "product_code": "NSG-001",
      "product_name": "Nasi Goreng",
      "product_category_id": "CAT-001",
      "product_description": "Nasi goreng spesial",
      "product_image": "url/to/image.jpg",
      "product_is_active": true,
      "category": {
        "category_id": "CAT-001",
        "category_name": "Makanan"
      },
      "variants": [
        {
          "product_varian_id": "VAR-001",
          "product_varian_product_id": "PRD-001",
          "product_varian_name": "Pedas",
          "product_varian_price": 15000,
          "product_varian_stock": 98,
          "product_varian_is_active": true
        }
      ]
    }
  ]
}
```

#### 2. Get Product by ID
```
GET /api/products/:productId
```

**Required Response:**
```json
{
  "error": false,
  "message": "Berhasil mengambil data produk",
  "data": {
    "product_id": "PRD-001",
    "product_name": "Nasi Goreng",
    "variants": [...]
  }
}
```

#### 3. Get All Categories
```
GET /api/categories
```

**Required Response:**
```json
{
  "error": false,
  "message": "Berhasil mengambil data kategori",
  "data": [
    {
      "category_id": "CAT-001",
      "category_name": "Makanan"
    },
    {
      "category_id": "CAT-002",
      "category_name": "Minuman"
    }
  ]
}
```

#### 4. Search Products
```
GET /api/products/search?q=nasi
```

**Required Response:**
```json
{
  "error": false,
  "message": "Hasil pencarian produk",
  "data": [
    {
      "product_id": "PRD-001",
      "product_name": "Nasi Goreng",
      "variants": [...]
    }
  ]
}
```

### Temporary Solution (Frontend)

Untuk sementara, aplikasi menggunakan **dummy data** di frontend (`src/pages/POS.tsx`):

```typescript
const dummyProductsData: Product[] = [
  {
    product_id: 'PRD-001',
    product_name: 'Nasi Goreng',
    variants: [...]
  }
];
```

### Action Required

1. **Backend Developer** harus membuat endpoint `/api/products` dengan response sesuai interface `Product` di `src/services/productService.ts`
2. Setelah endpoint ready, uncomment kode di `POS.tsx` (line ~50-75) untuk menggunakan real API
3. Remove dummy data dari `POS.tsx`

### Files Affected

- `src/services/productService.ts` - Service sudah siap, hanya menunggu endpoint
- `src/pages/POS.tsx` - Temporarily using dummy data
- Interface sudah lengkap dan sesuai dengan kebutuhan

### Database Tables Expected

Backend seharusnya punya tabel:
- `tb_product` atau `products`
- `tb_product_varian` atau `product_variants`
- `tb_product_category` atau `categories`

Sesuai dengan foreign key yang ada di `tb_customer_order_detail` dan `temp_cart`.

---

**Status:** 🔴 Blocking untuk production  
**Priority:** High  
**Estimated Backend Work:** 2-4 hours
