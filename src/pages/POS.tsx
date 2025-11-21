import React, { useState } from 'react';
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
import './POS.css';

interface CartItem {
  product_varian_id: string;
  product_name: string;
  variant_name: string;
  price: number;
  quantity: number;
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

  // Dummy product data - replace with actual API call
  const dummyProducts = [
    { id: 'PRD-015', name: 'Nasi Goreng', category: 'Makanan', variants: [
      { id: 'var-001', name: 'Pedas', price: 15000, stock: 98 },
      { id: 'var-002', name: 'Manis', price: 20000, stock: 50 }
    ]},
    { id: 'PRD-018', name: 'Nasi Kentang', category: 'Makanan', variants: [
      { id: 'var-003', name: 'Pedas', price: 15000, stock: 100 },
      { id: 'var-004', name: 'Manis', price: 20000, stock: 50 }
    ]},
    { id: 'PRD-020', name: 'Mie Ayam', category: 'Makanan', variants: [
      { id: 'var-005', name: 'Reguler', price: 18000, stock: 75 }
    ]},
    { id: 'PRD-021', name: 'Es Teh', category: 'Minuman', variants: [
      { id: 'var-006', name: 'Manis', price: 5000, stock: 120 }
    ]},
  ];

  const categories = ['all', 'Makanan', 'Minuman'];

  const addToCart = (productId: string, productName: string, variant: any) => {
    const existingItem = cart.find((item) => item.product_varian_id === variant.id);
    
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product_varian_id === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          product_varian_id: variant.id,
          product_name: productName,
          variant_name: variant.name,
          price: variant.price,
          quantity: 1,
        },
      ]);
    }
  };

  const filteredProducts = dummyProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const clearCart = () => {
    setCart([]);
    setReceivedAmount(0);
  };

  const updateQuantity = (productVarianId: string, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.product_varian_id === productVarianId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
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
    return calculateSubtotal(); // Add discount logic here if needed
  };

  const calculateChange = () => {
    const total = calculateTotal();
    return receivedAmount >= total ? receivedAmount - total : 0;
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setToastMessage('Keranjang kosong');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    if (receivedAmount < calculateTotal()) {
      setToastMessage('Uang yang diterima kurang');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      const transactionDetails: TransactionDetail[] = cart.map((item) => ({
        trans_detail_product_varian_id: item.product_varian_id,
        trans_detail_qty: item.quantity,
        trans_detail_price: item.price,
        trans_detail_subtotal: item.price * item.quantity,
      }));

      const invoice = `INV-${Date.now()}`;
      const subtotal = calculateSubtotal();
      const total = calculateTotal();
      const refund = calculateChange();

      const response = await createTransaction({
        trans_user_id: 'usr-001', // Replace with actual user ID from auth
        trans_invoice: invoice,
        trans_qty_total: cart.reduce((sum, item) => sum + item.quantity, 0),
        trans_product_total: cart.length,
        trans_subtotal: subtotal,
        trans_discount: 0,
        trans_total: total,
        trans_received_total: receivedAmount,
        trans_refund_total: refund,
        trans_status: 1,
        trans_detail: transactionDetails,
      });

      if (!response.error) {
        setToastMessage('Transaksi berhasil!');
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
              {filteredProducts.map((product) => (
                <div key={product.id} className="product-item-card">
                  <div className="product-image-placeholder">
                    <IonIcon icon={cartOutline} />
                  </div>
                  <div className="product-info">
                    <IonBadge className="category-badge">{product.category}</IonBadge>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-code">{product.id}</p>
                    
                    {/* Product Variants */}
                    <div className="product-variants">
                      {product.variants.map((variant) => (
                        <div key={variant.id} className="variant-row">
                          <div className="variant-info">
                            <span className="variant-name">{variant.name}</span>
                            <span className="variant-price">Rp {variant.price.toLocaleString()}</span>
                            <span className="variant-stock">(Stock: {variant.stock})</span>
                          </div>
                          <IonButton
                            className="add-variant-btn"
                            size="small"
                            onClick={() => addToCart(product.id, product.name, variant)}
                          >
                            <IonIcon icon={addOutline} />
                          </IonButton>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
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
