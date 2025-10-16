import { TestBed } from '@angular/core/testing';
import { LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import { createSignalRHub, signalrReducer } from '@hcworkspace/livecount/signalr/data-access';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { LiveCountMessageFacade } from './livecount-message.facade';

describe('LiveCountMessageFacade', () => {
  let store: MockStore<typeof signalrReducer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LiveCountMessageFacade,
        provideMockStore({}),
        { provide: LC_MESSAGE_URI, useValue: 'test-notifications-url' },
      ],
    });

    store = TestBed.inject(Store) as MockStore<typeof signalrReducer>;
  });

  describe('createSignalRHub', () => {
    it('should dispatch createSignalRHub action with correct parameters', () => {
      const facade = TestBed.inject(LiveCountMessageFacade);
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
