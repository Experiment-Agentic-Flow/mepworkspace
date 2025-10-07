import { TestBed } from '@angular/core/testing';
import { createSignalRHub, signalrReducer } from '@hcworkspace/livecount/signalr/data-access';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NotificationsFacade } from './notifications.facade';
import { LC_MESSAGE_URI } from '@hcworkspace/livecount/notifications/tokens';

describe('NotificationsFacade', () => {
  let store: MockStore<typeof signalrReducer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NotificationsFacade,
        provideMockStore({}),
        { provide: LC_MESSAGE_URI, useValue: 'test-notifications-url' },
      ],
    });

    store = TestBed.inject(Store) as MockStore<typeof signalrReducer>;
  });

  describe('createSignalRHub', () => {
    it('should dispatch createSignalRHub action with correct parameters', () => {
      const facade = TestBed.inject(NotificationsFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.createSignalRHub();

      expect(dispatchSpy).toHaveBeenCalledWith(
        createSignalRHub({
          hubName: 'NotificationHub',
          url: 'test-notifications-url',
        })
      );
    });
  });
});
