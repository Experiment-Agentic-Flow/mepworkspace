import { createFeatureSelector } from '@ngrx/store';

const notificationReducerKey = 'notification';
const getNotificationsStore = createFeatureSelector(notificationReducerKey);

export const notificationsQuery = {
  getNotificationsStore,
};
