import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonInput,
  IonButton,
  IonItem,
  IonCard,
  IonCardContent,
  IonLoading,
  IonToast,
  IonIcon,
} from '@ionic/react';
import { callOutline, lockClosedOutline, logInOutline, cartOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { login } from '../services/authService';
import { getCurrentFCMToken } from '../services/fcmService';
import './Login.css';

const Login: React.FC = () => {
  const history = useHistory();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const handleLogin = async () => {
    if (!phoneNumber || !password) {
      setToastMessage('Nomor telepon dan password harus diisi');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      // Get FCM token
      const fcmToken = await getCurrentFCMToken();
      console.log('FCM Token:', fcmToken);
      const response = await login({
        phonenumber: phoneNumber,
        password: password,
        fcm_token: fcmToken || undefined,
      });

      if (!response.error) {
        setToastMessage('Login berhasil!');
        setToastColor('success');
        setShowToast(true);
        setTimeout(() => {
          history.push('/app/dashboard');
        }, 1000);
      } else {
        setToastMessage(response.message);
        setToastColor('danger');
        setShowToast(true);
      }
    } catch (error: any) {
      setToastMessage(error?.message || 'Login gagal. Silakan coba lagi.');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="login-page" fullscreen>
        <div className="login-background">
          <div className="login-container">
            <div className="login-header">
              <div className="logo-container">
                <div className="logo-circle">
                  <IonIcon icon={cartOutline} className="logo-icon" />
                </div>
              </div>
              <h1 className="app-title">E-Canteen</h1>
              <p className="app-subtitle">Cashier Management System</p>
            </div>

            <IonCard className="login-card">
              <IonCardContent className="login-card-content">
                <h2 className="login-title">Welcome Back</h2>
                <p className="login-subtitle">Sign in to continue</p>

                <div className="input-group">
                  <IonItem lines="none" className="custom-input">
                    <IonIcon icon={callOutline} slot="start" className="input-icon" />
                    <IonInput
                      type="tel"
                      value={phoneNumber}
                      onIonInput={(e) => setPhoneNumber(e.detail.value!)}
                      placeholder="Nomor Telepon"
                    />
                  </IonItem>
                </div>

                <div className="input-group">
                  <IonItem lines="none" className="custom-input">
                    <IonIcon icon={lockClosedOutline} slot="start" className="input-icon" />
                    <IonInput
                      type="password"
                      value={password}
                      onIonInput={(e) => setPassword(e.detail.value!)}
                      placeholder="Password"
                    />
                  </IonItem>
                </div>

                <IonButton
                  expand="block"
                  onClick={handleLogin}
                  className="login-button"
                  size="large"
                >
                  <IonIcon icon={logInOutline} slot="start" />
                  Sign In
                </IonButton>
              </IonCardContent>
            </IonCard>

            <div className="login-footer">
              <p>Powered by E-Canteen Team</p>
            </div>
          </div>
        </div>

        <IonLoading isOpen={loading} message="Mohon tunggu..." />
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

export default Login;
