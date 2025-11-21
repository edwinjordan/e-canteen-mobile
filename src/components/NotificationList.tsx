/**
 * Notification List Component
 * Displays list of notifications in a popover
 */

import React from 'react';
import {
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonButton,
    IonIcon,
    IonText,
    IonNote,
} from '@ionic/react';
import { trashOutline, checkmarkDoneOutline, notificationsOffOutline } from 'ionicons/icons';
import { useNotifications } from '../contexts/NotificationContext';
import './NotificationList.css';

const NotificationList: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();

    const formatTimestamp = (timestamp: number) => {
        const now = Date.now();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Baru saja';
        if (minutes < 60) return `${minutes} menit yang lalu`;
        if (hours < 24) return `${hours} jam yang lalu`;
        return `${days} hari yang lalu`;
    };

    const handleNotificationClick = (id: string) => {
        markAsRead(id);
    };

    return (
        <div className="notification-list-container">
            <div className="notification-header">
                <h3>Notifikasi</h3>
                {unreadCount > 0 && (
                    <IonBadge color="primary">{unreadCount} baru</IonBadge>
                )}
            </div>

            {notifications.length > 0 && (
                <div className="notification-actions">
                    <IonButton
                        size="small"
                        fill="clear"
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                    >
                        <IonIcon icon={checkmarkDoneOutline} slot="start" />
                        Tandai Semua Dibaca
                    </IonButton>
                    <IonButton size="small" fill="clear" color="danger" onClick={clearAll}>
                        <IonIcon icon={trashOutline} slot="start" />
                        Hapus Semua
                    </IonButton>
                </div>
            )}

            {notifications.length === 0 ? (
                <div className="notification-empty">
                    <IonIcon icon={notificationsOffOutline} className="empty-icon" />
                    <IonText color="medium">
                        <p>Tidak ada notifikasi</p>
                    </IonText>
                </div>
            ) : (
                <IonList className="notification-list">
                    {notifications.map((notification) => (
                        <IonItem
                            key={notification.id}
                            button
                            onClick={() => handleNotificationClick(notification.id)}
                            className={notification.read ? 'notification-read' : 'notification-unread'}
                        >
                            <IonLabel>
                                <h3>{notification.title}</h3>
                                <p>{notification.body}</p>
                                <IonNote>{formatTimestamp(notification.timestamp)}</IonNote>
                            </IonLabel>
                            {!notification.read && (
                                <IonBadge slot="end" color="primary">
                                    Baru
                                </IonBadge>
                            )}
                        </IonItem>
                    ))}
                </IonList>
            )}
        </div>
    );
};

export default NotificationList;
