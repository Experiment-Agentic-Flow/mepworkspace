import { TestBed } from '@angular/core/testing';
import { signalrReducer } from '@hcworkspace/livecount/signalr/data-access';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NotificationsFacade } from './notifications.facade';

describe('NotificationsFacade', () => {
  let store: MockStore<typeof signalrReducer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationsFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore<typeof signalrReducer>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(NotificationsFacade);
    expect(subject).toBeTruthy();
  });
});
