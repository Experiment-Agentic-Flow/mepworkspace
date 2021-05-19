import { SignalRHubState } from 'ngrx-signalr';
import { NotificationState } from '../notifications/notifications.reducer';
import { notificationsQuery } from './notifications.selectors';

describe('Notifications Selectors', () => {
  it('should select the feature state', () => {
    const expectedState: SignalRHubState = 'connected';

    const storeState: NotificationState = {
      notification: {
        hubStatuses: [
          {
            hubName: 'NotificationHub',
            state: 'connected',
          },
        ],
      },
    };
    const result = notificationsQuery.notificationsConnectionStatus(storeState);

    expect(result).toEqual(expectedState);
  });
});
