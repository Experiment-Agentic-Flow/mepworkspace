import { TestBed } from '@angular/core/testing';
import { ReplaySubject, firstValueFrom } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as UsersActions from './users.actions';
import { UsersFacade } from './users.facade';
import { usersQuery } from './users.selectors';

describe('UsersFacade', () => {
  let facade: UsersFacade;
  let store: MockStore;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        UsersFacade,
        provideMockStore(),
        provideMockActions(() => actions$)
      ]
    });

    facade = TestBed.inject(UsersFacade);
    store = TestBed.inject(MockStore);
  });

  afterEach(() => {
    store.resetSelectors();
  });

  it('exposes users$ emitted from the store selector', async () => {
    const users = [{ id: '1', name: 'Jane', email: 'jane@example.com' }];
    store.overrideSelector(usersQuery.getUsers, users);
    store.refreshState();

    await expect(firstValueFrom(facade.users$)).resolves.toEqual(users);
  });

  it('exposes loading$ emitted from the store selector', async () => {
    store.overrideSelector(usersQuery.getLoading, true);
    store.refreshState();

    await expect(firstValueFrom(facade.loading$)).resolves.toBe(true);
  });

  it('exposes error$ emitted from the store selector', async () => {
    const error = { message: 'Boom' };
    store.overrideSelector(usersQuery.getError, error);
    store.refreshState();

    await expect(firstValueFrom(facade.error$)).resolves.toBe(error);
  });

  it('dispatches getUsers when getUsers is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getUsers();

    expect(dispatchSpy).toHaveBeenCalledWith(UsersActions.getUsers());
  });

});
