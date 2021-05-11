import { SignalRHubState } from 'ngrx-signalr';
import { AppState } from '../app.reducer';
import { notificationsQuery } from './notifications.selectors';

describe('Notifications Selectors', () => {
  it('should select the feature state', () => {
    const expectedState: SignalRHubState = 'connected';

    const storeState: AppState = {
      notificationReducerKey: {
        hubStatuses: [
          {
            hubName: 'NotificationsHub',
            state: 'connected',
          },
        ],
      },
    };
    const result = notificationsQuery.notificationsConnectionStatus(storeState);

    expect(result).toEqual(expectedState);
  });
});
