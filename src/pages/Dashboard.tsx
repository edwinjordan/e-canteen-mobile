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
  IonGrid,
  IonRow,
  IonCol,
  IonRefresher,
  IonRefresherContent,
  IonLoading,
  IonButton,
  IonIcon,
  IonText,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonPopover,
  IonBadge,
  RefresherEventDetail,
} from '@ionic/react';
import { cashOutline, cartOutline, peopleOutline, logOutOutline, trendingUpOutline, statsChartOutline, notificationsOutline } from 'ionicons/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useHistory } from 'react-router-dom';
import { getDashboardStats, DashboardStats } from '../services/dashboardService';
import { logout } from '../services/authService';
import { useNotifications } from '../contexts/NotificationContext';
import NotificationList from '../components/NotificationList';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const history = useHistory();
  const { unreadCount } = useNotifications();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showNotifications, setShowNotifications] = useState(false);

  // Generate year options (current year ± 5 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const loadDashboard = async () => {
    try {
      const response = await getDashboardStats(selectedYear);
      if (!response.error) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [selectedYear]);

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await loadDashboard();
    event.detail.complete();
  };

  const handleLogout = async () => {
    try {
      await logout();
      history.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Custom tooltip for the chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: 'var(--ion-color-light)',
          padding: '10px',
          borderRadius: '8px',
          border: '1px solid var(--ion-color-medium)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--ion-color-dark)' }}>
            {payload[0].payload.month_name}
          </p>
          <p style={{ margin: '5px 0 0 0', color: 'var(--ion-color-primary)' }}>
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar className="dashboard-toolbar">
          <IonTitle>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <IonIcon icon={statsChartOutline} style={{ fontSize: '24px' }} />
              <span>Dashboard</span>
            </div>
          </IonTitle>
          <IonButton
            slot="end"
            fill="clear"
            onClick={() => setShowNotifications(true)}
            className="notification-btn"
            id="notification-trigger"
          >
            <IonIcon icon={notificationsOutline} slot="icon-only" />
            {unreadCount > 0 && (
              <IonBadge color="danger" className="notification-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </IonBadge>
            )}
          </IonButton>
          <IonButton slot="end" fill="clear" onClick={handleLogout} className="logout-btn">
            <IonIcon icon={logOutOutline} slot="icon-only" />
          </IonButton>
        </IonToolbar>
      </IonHeader>

      {/* Notification Popover */}
      <IonPopover
        trigger="notification-trigger"
        isOpen={showNotifications}
        onDidDismiss={() => setShowNotifications(false)}
        side="bottom"
        alignment="end"
      >
        <NotificationList onClose={() => setShowNotifications(false)} />
      </IonPopover>
      <IonContent fullscreen className="dashboard-content">      <IonHeader collapse="condense">
        <IonToolbar>
          <IonTitle size="large">Dashboard</IonTitle>
        </IonToolbar>
      </IonHeader>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>

        <div className="dashboard-container ion-padding">
          {/* Year Filter */}
          <IonCard style={{ marginBottom: '20px' }}>
            <IonCardContent style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <IonText>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                    <IonIcon icon={statsChartOutline} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Filter Tahun:
                  </h3>
                </IonText>
                <IonSelect
                  value={selectedYear}
                  onIonChange={(e) => setSelectedYear(e.detail.value)}
                  interface="popover"
                  placeholder="Pilih Tahun"
                  style={{
                    minWidth: '120px',
                    maxWidth: '150px',
                    '--padding-start': '12px',
                    '--padding-end': '12px',
                  }}
                >
                  {yearOptions.map((year) => (
                    <IonSelectOption key={year} value={year}>
                      {year}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              </div>
            </IonCardContent>
          </IonCard>

          {/* Statistics Cards */}
          <IonGrid>
            <IonRow>
              <IonCol size="12" sizeMd="4">
                <IonCard className="stat-card">
                  <IonCardContent>
                    <div className="stat-icon-container">
                      <IonIcon icon={cashOutline} className="stat-icon" color="success" />
                    </div>
                    <IonText>
                      <h2>{stats ? formatCurrency(stats.total_sales) : '-'}</h2>
                      <p>Total Penjualan</p>
                    </IonText>
                  </IonCardContent>
                </IonCard>
              </IonCol>
              <IonCol size="12" sizeMd="4">
                <IonCard className="stat-card">
                  <IonCardContent>
                    <div className="stat-icon-container">
                      <IonIcon icon={cartOutline} className="stat-icon" color="primary" />
                    </div>
                    <IonText>
                      <h2>{stats?.total_transactions || 0}</h2>
                      <p>Total Transaksi</p>
                    </IonText>
                  </IonCardContent>
                </IonCard>
              </IonCol>
              <IonCol size="12" sizeMd="4">
                <IonCard className="stat-card">
                  <IonCardContent>
                    <div className="stat-icon-container">
                      <IonIcon icon={peopleOutline} className="stat-icon" color="tertiary" />
                    </div>
                    <IonText>
                      <h2>{stats?.total_product_customers || 0}</h2>
                      <p>Total Product Dibeli</p>
                    </IonText>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>
          </IonGrid>

          {/* Monthly Sales Chart */}
          <IonCard>
            <IonCardHeader>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <IonCardTitle>
                  <IonIcon icon={trendingUpOutline} /> Penjualan Bulanan
                </IonCardTitle>
              </div>
            </IonCardHeader>
            <IonCardContent>
              {stats?.monthly_sales && stats.monthly_sales.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={stats.monthly_sales}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--ion-color-light-shade)" />
                    <XAxis
                      dataKey="month_name"
                      tick={{ fill: 'var(--ion-color-medium)' }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      tick={{ fill: 'var(--ion-color-medium)' }}
                      tickFormatter={(value) => `${(value / 1000000).toFixed(1)}jt`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="total_sales" radius={[8, 8, 0, 0]}>
                      {stats.monthly_sales.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="var(--ion-color-primary)" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <IonText color="medium">
                  <p>Tidak ada data penjualan</p>
                </IonText>
              )}
            </IonCardContent>
          </IonCard>

          {/* Top Products */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Top 10 Produk Terlaris</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {stats?.top_products && stats.top_products.length > 0 ? (
                <IonList>
                  {stats.top_products.map((product, index) => (
                    <IonItem key={product.product_id}>
                      <IonLabel>
                        <h3>
                          #{index + 1} {product.product_name}
                        </h3>
                        <p>
                          {product.variant_name} - Terjual: {product.total_quantity} pcs
                        </p>
                        <p>{formatCurrency(product.total_sales)}</p>
                      </IonLabel>
                    </IonItem>
                  ))}
                </IonList>
              ) : (
                <IonText color="medium">
                  <p>Tidak ada data produk</p>
                </IonText>
              )}
            </IonCardContent>
          </IonCard>
        </div>

        <IonLoading isOpen={loading} message="Memuat data..." />
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
