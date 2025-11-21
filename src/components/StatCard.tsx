import React from 'react';
import { IonCard, IonCardContent, IonIcon, IonText } from '@ionic/react';
import './StatCard.css';

interface StatCardProps {
  icon: string;
  iconColor?: string;
  value: string | number;
  label: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, iconColor = 'primary', value, label }) => {
  return (
    <IonCard className="stat-card">
      <IonCardContent>
        <div className="stat-icon-container">
          <IonIcon icon={icon} className="stat-icon" color={iconColor} />
        </div>
        <IonText>
          <h2>{value}</h2>
          <p>{label}</p>
        </IonText>
      </IonCardContent>
    </IonCard>
  );
};

export default StatCard;
