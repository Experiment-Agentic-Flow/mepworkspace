import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { signalrReducer, SignalRHubState } from 'ngrx-signalr';
import { notificationsQuery } from './notifications.selectors';
import { NotificationsFacade } from './notifications.facade';
import { AppState } from '../app.reducer';
import { of, EMPTY } from 'rxjs';

describe('NotificationsFacade', () => {
  let store: MockStore<typeof signalrReducer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationsFacade, provideMockStore({ })],
    });

    store = TestBed.inject(Store) as MockStore<typeof signalrReducer>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(NotificationsFacade);
    expect(subject).toBeTruthy();
  });

  it('notificationsActions$ should return the signalR hubstatus provided by selector from store', () => {
    const notificationsActions: SignalRHubState = "unstarted";

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === notificationsQuery.notificationsConnectionStatus) {
        return of(notificationsActions);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(NotificationsFacade);
    const emits = [];
    subject.notificationsStatus$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(notificationsActions);
  });
});
