import { createFeatureSelector } from '@ngrx/store';

export const notificationReducerKey = 'notification';
const getNotificationsStore = createFeatureSelector(notificationReducerKey);

export const notificationsQuery = {
  getNotificationsStore,
};
