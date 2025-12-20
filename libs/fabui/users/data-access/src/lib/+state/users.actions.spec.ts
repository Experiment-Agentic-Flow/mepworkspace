import { getUsers, getUsersFailure, getUsersSuccess } from './users.actions';

describe('Users Actions', () => {
  it('getUsers returns an action with the expected type', () => {
    expect(getUsers().type).toBe('[Users] Get Users');
  });

  it('getUsersSuccess returns the payload provided', () => {
    const users = [{ id: '1', name: 'Jane Doe', email: 'jane@example.com' }];

    const action = getUsersSuccess({ users });

    expect(action.type).toBe('[Users] Get Users Success');
    expect(action.users).toBe(users);
  });

  it('getUsersFailure returns the error provided', () => {
    const error = { message: 'Boom' };

    const action = getUsersFailure({ error });

    expect(action.type).toBe('[Users] Get Users Failure');
    expect(action.error).toBe(error);
  });
});
