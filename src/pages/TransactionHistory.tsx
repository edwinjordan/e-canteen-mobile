import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonList,
  IonItem,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonLoading,
  IonText,
  IonBadge,
  IonIcon,
  RefresherEventDetail,
} from '@ionic/react';
import { receiptOutline } from 'ionicons/icons';
import { getAllTransactions, Transaction } from '../services/transactionService';
import './TransactionHistory.css';

const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTransactions = async () => {
    try {
      const response = await getAllTransactions();
      if (!response.error) {
        setTransactions(response.data);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await loadTransactions();
    event.detail.complete();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar className="history-toolbar">
          <IonTitle>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <IonIcon icon={receiptOutline} style={{ fontSize: '24px' }} />
              <span>Riwayat Transaksi</span>
            </div>
          </IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="history-content">
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Riwayat Transaksi</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>

        <div className="ion-padding">
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Daftar Transaksi</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {transactions.length === 0 ? (
                <IonText color="medium">
                  <p>Belum ada transaksi</p>
                </IonText>
              ) : (
                <IonList>
                  {transactions.map((transaction) => (
                    <IonItem key={transaction.trans_id}>
                      <IonLabel>
                        <h2>{transaction.trans_invoice}</h2>
                        <p>{formatDate(transaction.trans_create_at)}</p>
                        <p>
                          {transaction.customer?.customer_name || 'Guest'} - {transaction.trans_qty_total} item(s)
                        </p>
                        <h3>{formatCurrency(transaction.trans_total)}</h3>
                      </IonLabel>
                      <IonBadge slot="end" color={transaction.trans_status === 1 ? 'success' : 'danger'}>
                        {transaction.trans_status === 1 ? 'Selesai' : 'Batal'}
                      </IonBadge>
                    </IonItem>
                  ))}
                </IonList>
              )}
            </IonCardContent>
          </IonCard>
        </div>

        <IonLoading isOpen={loading} message="Memuat transaksi..." />
      </IonContent>
    </IonPage>
  );
};

export default TransactionHistory;
