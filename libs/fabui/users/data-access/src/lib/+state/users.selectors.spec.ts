import { USERS_FEATURE_KEY, UsersState } from './users.reducer';
import { usersQuery } from './users.selectors';

describe('users selectors', () => {
  const users = [{ id: '1', name: 'Jane', email: 'jane@example.com' }];
  const error = { message: 'Boom' };
  const state: Record<string, UsersState> = {
    [USERS_FEATURE_KEY]: {
      users,
      loading: true,
      error,
    },
  };

  it('getUsers returns the list of users', () => {
    expect(usersQuery.getUsers(state)).toEqual(users);
  });

  it('getLoading returns the loading flag', () => {
    expect(usersQuery.getLoading(state)).toBe(true);
  });

  it('getError returns the error', () => {
    expect(usersQuery.getError(state)).toBe(error);
  });
});
