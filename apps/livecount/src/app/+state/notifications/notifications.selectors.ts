import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BaseSignalRStoreState } from 'ngrx-signalr';

import { environment } from '../../../environments/environment';

const notificationReducerKey: string = 'notificationReducerKey';

const getNotificationsStore = createFeatureSelector(notificationReducerKey);

const notificationsConnectionStatus = createSelector(getNotificationsStore, (state: BaseSignalRStoreState) => {
  const hubStatuses = state.hubStatuses;

  if (hubStatuses) {
    const notificationHub = hubStatuses.find((x) => x.hubName === environment.notificationsSettings.notificationsHubName);

    if (notificationHub) {
      return notificationHub.state;
    }
  }

  return 'disconnected';
});

export const notificationsQuery = {
  getNotificationsStore,
  notificationsConnectionStatus
};
