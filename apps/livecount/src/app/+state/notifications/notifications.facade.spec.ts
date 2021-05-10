import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { notificationsQuery } from './notifications.selectors';
import { NotificationsFacade } from './notifications.facade';
import { AppState } from '../app.reducer';

fdescribe('NotificationsFacade', () => {
  let store: MockStore<AppState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationsFacade, provideMockStore({ })],
    });

    store = TestBed.inject(Store) as MockStore<AppState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(NotificationsFacade);
    expect(subject).toBeTruthy();
  });
});
