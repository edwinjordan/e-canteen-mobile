import React from 'react';
import { IonCard, IonCardContent, IonText } from '@ionic/react';
import './ProductCard.css';

interface ProductCardProps {
  productName: string;
  variantName: string;
  price: number;
  onClick: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ productName, variantName, price, onClick }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <IonCard className="product-card" onClick={onClick} button>
      <IonCardContent>
        <IonText>
          <h3>{productName}</h3>
          <p>{variantName}</p>
          <p className="product-price">{formatCurrency(price)}</p>
        </IonText>
      </IonCardContent>
    </IonCard>
  );
};

export default ProductCard;
