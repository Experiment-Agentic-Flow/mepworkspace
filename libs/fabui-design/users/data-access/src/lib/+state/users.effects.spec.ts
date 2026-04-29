import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of, throwError } from 'rxjs';

import * as UsersActions from './users.actions';
import { UsersEffects } from './users.effects';
import { UsersService } from '../services/users.services';

describe('UsersEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: UsersEffects;
  let usersService: jest.Mocked<UsersService>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        UsersEffects,
        provideMockActions(() => actions$),
        {
          provide: UsersService,
          useValue: {
            getUsers: jest.fn(),
          },
        },
      ],
    });

    effects = TestBed.inject(UsersEffects);
    usersService = TestBed.inject(UsersService) as jest.Mocked<UsersService>;
  });

  it('dispatches getUsersSuccess when the service resolves', (done) => {
    const users = [{ id: '1', name: 'Jane Doe', email: 'jane@example.com' }];
    usersService.getUsers.mockReturnValue(of(users));

    effects.getUsers$.subscribe((action) => {
      expect(action).toEqual(UsersActions.getUsersSuccess({ users }));
      done();
    });

    actions$.next(UsersActions.getUsers());
  });

  it('dispatches getUsersFailure when the service errors', (done) => {
    const error = { message: 'Boom' };
    usersService.getUsers.mockReturnValue(throwError(() => error));

    effects.getUsers$.subscribe((action) => {
      expect(action).toEqual(UsersActions.getUsersFailure({ error }));
      done();
    });

    actions$.next(UsersActions.getUsers());
  });
});
