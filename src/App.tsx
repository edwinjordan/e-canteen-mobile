import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { statsChartOutline, cartOutline, timeOutline } from 'ionicons/icons';
import { useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import TransactionHistory from './pages/TransactionHistory';
import { isAuthenticated } from './services/api';
import { initializeFCM, onMessageListener } from './services/fcmService';
import { NotificationProvider, useNotifications } from './contexts/NotificationContext';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import './theme/custom.css';

setupIonicReact();


const AppContent: React.FC = () => {
  const { addNotification } = useNotifications();

  // Initialize FCM when app loads
  useEffect(() => {
    const setupFCM = async () => {
      try {
        // Register service worker for FCM
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
          console.log('Service Worker registered:', registration);
        }

        // Initialize FCM
        await initializeFCM();

        // Listen for foreground messages
        const unsubscribe = onMessageListener((payload) => {
          console.log('Received foreground message:', payload);

          // Add notification to context
          if (payload.notification) {
            addNotification({
              title: payload.notification.title || 'New Notification',
              body: payload.notification.body || '',
              data: payload.data,
            });
          }
        });

        return unsubscribe;
      } catch (error) {
        console.error('Error setting up FCM:', error);
      }
    };

    setupFCM();
  }, [addNotification]);

  const PrivateRoute = ({ children, ...rest }: any) => {
    return (
      <Route
        {...rest}
        render={() => (isAuthenticated() ? children : <Redirect to="/login" />)}
      />
    );
  };

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          {/* Public Routes */}
          <Route exact path="/login">
            <Login />
          </Route>

          {/* Protected Routes with Tabs */}
          <PrivateRoute path="/app">
            <IonTabs>
              <IonRouterOutlet>
                <Route exact path="/app/dashboard">
                  <Dashboard />
                </Route>
                <Route exact path="/app/pos">
                  <POS />
                </Route>
                <Route exact path="/app/history">
                  <TransactionHistory />
                </Route>
                <Route exact path="/app">
                  <Redirect to="/app/dashboard" />
                </Route>
              </IonRouterOutlet>
              <IonTabBar slot="bottom">
                <IonTabButton tab="dashboard" href="/app/dashboard">
                  <IonIcon aria-hidden="true" icon={statsChartOutline} />
                  <IonLabel>Dashboard</IonLabel>
                </IonTabButton>
                <IonTabButton tab="pos" href="/app/pos">
                  <IonIcon aria-hidden="true" icon={cartOutline} />
                  <IonLabel>Kasir</IonLabel>
                </IonTabButton>
                <IonTabButton tab="history" href="/app/history">
                  <IonIcon aria-hidden="true" icon={timeOutline} />
                  <IonLabel>Riwayat</IonLabel>
                </IonTabButton>
              </IonTabBar>
            </IonTabs>
          </PrivateRoute>

          {/* Default Redirect */}
          <Route exact path="/">
            <Redirect to={isAuthenticated() ? '/app/dashboard' : '/login'} />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

const App: React.FC = () => {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
};

export default App;
