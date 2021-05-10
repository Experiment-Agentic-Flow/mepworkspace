import { createFeatureSelector, createSelector } from '@ngrx/store';

import { environment } from '../../../environments/environment';

const notificationReducerKey: string = 'notificationReducerKey';

const getNotificationsStore = createFeatureSelector(notificationReducerKey);

const notificationsConnectionStatus = createSelector(getNotificationsStore, (state: any) => {
  let hubStatuses = state.hubStatuses;

  if (hubStatuses && hubStatuses.length > 0) {
    const notificationHub = hubStatuses.find((x) => x.hubName === environment.notificationsSettings.notificationsHubName);

    if (notificationHub) {
      return notificationHub.state;
    }

    return 'disconnected';
  }
});

export const notificationsQuery = {
  getNotificationsStore,
  notificationsConnectionStatus
};
