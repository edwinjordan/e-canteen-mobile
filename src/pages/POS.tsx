import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonIcon,
  IonToast,
  IonLoading,
  IonText,
  IonBadge,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import { addOutline, removeOutline, trashOutline, cartOutline, searchOutline, checkmarkCircleOutline, funnelOutline, chevronDownOutline, chevronUpOutline } from 'ionicons/icons';
import { createTransaction, TransactionDetail } from '../services/transactionService';
import { getAllProducts, Product } from '../services/productService';
import './POS.css';

interface CartItem {
  product_varian_id: string;
  product_name: string;
  variant_name: string;
  price: number;
  quantity: number;
  stock: number;
}

const POS: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['all']);

  // Load products from API
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await getAllProducts();
      if (!response.error && response.data) {
        setProducts(response.data);
        
        // Extract unique categories
        const uniqueCategories = ['all', ...new Set(
          response.data
            .filter(p => p.category?.category_name)
            .map(p => p.category!.category_name)
        )];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setToastMessage('Gagal memuat produk');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (productId: string, productName: string, variant: any) => {
    const existingItem = cart.find((item) => item.product_varian_id === variant.product_varian_id);
    
    if (existingItem) {
      if (existingItem.quantity >= variant.product_varian_stock) {
        setToastMessage('Stok tidak mencukupi');
        setToastColor('danger');
        setShowToast(true);
        return;
      }
      
      setCart(
        cart.map((item) =>
          item.product_varian_id === variant.product_varian_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      if (variant.product_varian_stock < 1) {
        setToastMessage('Produk habis');
        setToastColor('danger');
        setShowToast(true);
        return;
      }
      
      setCart([
        ...cart,
        {
          product_varian_id: variant.product_varian_id,
          product_name: productName,
          variant_name: variant.product_varian_name,
          price: variant.product_varian_price,
          quantity: 1,
          stock: variant.product_varian_stock,
        },
      ]);
    }
    
    setToastMessage('Produk ditambahkan ke keranjang');
    setToastColor('success');
    setShowToast(true);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.product_name.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category?.category_name === selectedCategory;
    const isActive = product.product_is_active;
    return matchesSearch && matchesCategory && isActive;
  });

  const clearCart = () => {
    setCart([]);
    setReceivedAmount(0);
  };

  const updateQuantity = (productVarianId: string, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product_varian_id === productVarianId) {
            const newQty = item.quantity + delta;
            
            // Check stock limit
            if (newQty > item.stock) {
              setToastMessage('Stok tidak mencukupi');
              setToastColor('danger');
              setShowToast(true);
              return item;
            }
            
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productVarianId: string) => {
    setCart(cart.filter((item) => item.product_varian_id !== productVarianId));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateTotal = () => {
    return calculateSubtotal();
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setToastMessage('Keranjang kosong');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    setLoading(true);

    try {
      const subtotal = calculateSubtotal();
      const discount = 0;
      const total = subtotal - discount;

      const transactionDetails: TransactionDetail[] = cart.map((item) => ({
        trans_detail_product_varian_id: item.product_varian_id,
        trans_detail_qty: item.quantity,
        trans_detail_price: item.price,
        trans_detail_subtotal: item.price * item.quantity,
      }));

      // Generate a unique invoice number
      const invoice = `INV-${Date.now()}`;
      
      const response = await createTransaction({
        trans_user_id: localStorage.getItem('userId') || '1',
        trans_invoice: invoice,
        trans_qty_total: cart.reduce((sum, item) => sum + item.quantity, 0),
        trans_product_total: cart.length,
        trans_subtotal: subtotal,
        trans_discount: discount,
        trans_total: total,
        trans_received_total: total,
        trans_refund_total: 0,
        trans_status: 1,
        trans_detail: transactionDetails,
      });

      if (!response.error) {
        setToastMessage(`Transaksi berhasil! ${invoice}`);
        setToastColor('success');
        setShowToast(true);
        // Reset form
        setCart([]);
        setReceivedAmount(0);
      } else {
        setToastMessage(response.message);
        setToastColor('danger');
        setShowToast(true);
      }
    } catch (error: any) {
      setToastMessage(error?.message || 'Transaksi gagal');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <IonPage>
      <IonContent fullscreen className="pos-page">
        <div className="pos-container">
          {/* Left Panel - Product Selection */}
          <div className="product-selection-panel">
            <div className="panel-header">
              <IonIcon icon={cartOutline} className="panel-icon" />
              <h1>Product Selection</h1>
            </div>

            {/* Filter Toggle Button (Mobile Only) */}
            <div className="filter-toggle-section">
              <IonButton
                className="filter-toggle-btn"
                fill="clear"
                onClick={() => setShowFilters(!showFilters)}
              >
                <IonIcon icon={funnelOutline} slot="start" />
                Filters
                <IonIcon icon={showFilters ? chevronUpOutline : chevronDownOutline} slot="end" />
              </IonButton>
            </div>

            {/* Search and Filter */}
            <div className={`search-filter-container ${showFilters ? 'show' : ''}`}>
              <div className="search-box">
                <IonIcon icon={searchOutline} className="search-icon" />
                <IonSearchbar
                  value={searchText}
                  onIonInput={(e) => setSearchText(e.detail.value!)}
                  placeholder="Search products..."
                  className="custom-searchbar"
                />
              </div>
              <div className="category-select">
                <IonSelect
                  value={selectedCategory}
                  onIonChange={(e) => setSelectedCategory(e.detail.value)}
                  interface="popover"
                  placeholder="All Categories"
                  className="custom-select"
                >
                  <IonSelectOption value="all">All Categories</IonSelectOption>
                  {categories.filter(c => c !== 'all').map(cat => (
                    <IonSelectOption key={cat} value={cat}>{cat}</IonSelectOption>
                  ))}
                </IonSelect>
              </div>
            </div>

            {/* Products Grid */}
            <div className="products-grid">
              {filteredProducts.length === 0 ? (
                <div className="empty-products">
                  <IonText color="medium">
                    <p>Tidak ada produk ditemukan</p>
                  </IonText>
                </div>
              ) : (
                filteredProducts.map((product) => (
                  <div key={product.product_id} className="product-item-card">
                    <div className="product-image-placeholder">
                      <IonIcon icon={cartOutline} />
                    </div>
                    <div className="product-info">
                      <IonBadge className="category-badge">
                        {product.category?.category_name || 'Uncategorized'}
                      </IonBadge>
                      <h3 className="product-name">{product.product_name}</h3>
                      <p className="product-code">{product.product_code}</p>
                      
                      {/* Product Variants */}
                      <div className="product-variants">
                        {product.variants && product.variants.length > 0 ? (
                          product.variants
                            .filter(v => v.product_varian_is_active)
                            .map((variant) => (
                              <div key={variant.product_varian_id} className="variant-row">
                                <div className="variant-info">
                                  <span className="variant-name">{variant.product_varian_name}</span>
                                  <span className="variant-price">
                                    Rp {variant.product_varian_price.toLocaleString()}
                                  </span>
                                  <span className="variant-stock">
                                    (Stock: {variant.product_varian_stock})
                                  </span>
                                </div>
                                <IonButton
                                  className="add-variant-btn"
                                  size="small"
                                  onClick={() => addToCart(product.product_id, product.product_name, variant)}
                                  disabled={variant.product_varian_stock < 1}
                                >
                                  <IonIcon icon={addOutline} />
                                </IonButton>
                              </div>
                            ))
                        ) : (
                          <IonText color="medium">
                            <p style={{ fontSize: '13px', margin: '8px 0' }}>Tidak ada varian tersedia</p>
                          </IonText>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Panel - Shopping Cart */}
          <div className="shopping-cart-panel">
            <div className="cart-header">
              <IonIcon icon={cartOutline} className="cart-icon" />
              <h1>Shopping Cart</h1>
            </div>

            <div className="cart-content">
              {cart.length === 0 ? (
                <div className="empty-cart">
                  <IonIcon icon={cartOutline} className="empty-cart-icon" />
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="cart-items">
                    {cart.map((item) => (
                      <div key={item.product_varian_id} className="cart-item">
                        <div className="cart-item-header">
                          <span className="item-name-badge">{item.variant_name}</span>
                          <IonButton
                            fill="clear"
                            size="small"
                            className="remove-item-btn"
                            onClick={() => removeFromCart(item.product_varian_id)}
                          >
                            <IonIcon icon={trashOutline} color="danger" />
                          </IonButton>
                        </div>
                        
                        <div className="cart-item-details">
                          <div className="item-price-label">
                            <span className="price-label">Price:</span>
                            <span className="price-value">Rp {item.price.toLocaleString()}</span>
                          </div>
                          
                          <div className="item-quantity">
                            <span className="quantity-label">Quantity:</span>
                            <div className="quantity-controls-inline">
                              <IonButton
                                size="small"
                                fill="outline"
                                className="qty-btn"
                                onClick={() => updateQuantity(item.product_varian_id, -1)}
                              >
                                -
                              </IonButton>
                              <span className="qty-display">{item.quantity}</span>
                              <IonButton
                                size="small"
                                fill="outline"
                                className="qty-btn"
                                onClick={() => updateQuantity(item.product_varian_id, 1)}
                              >
                                +
                              </IonButton>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cart Summary */}
                  <div className="cart-summary-section">
                    <div className="summary-row">
                      <span className="summary-label">Subtotal:</span>
                      <span className="summary-value">Rp {calculateSubtotal().toLocaleString()}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Discount:</span>
                      <span className="summary-value discount">- Rp 0</span>
                    </div>
                    <div className="summary-row total-row">
                      <span className="summary-label">Total:</span>
                      <span className="summary-value total">Rp {calculateTotal().toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <IonButton
                    expand="block"
                    className="checkout-btn"
                    onClick={handleCheckout}
                    disabled={cart.length === 0}
                  >
                    <IonIcon icon={checkmarkCircleOutline} slot="start" />
                    Checkout
                  </IonButton>

                  {/* Clear Cart Button */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    className="clear-cart-btn"
                    onClick={clearCart}
                  >
                    <IonIcon icon={trashOutline} slot="start" />
                    Clear Cart
                  </IonButton>
                </>
              )}
            </div>
          </div>
        </div>

        <IonLoading isOpen={loading} message="Memproses transaksi..." />
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default POS;
