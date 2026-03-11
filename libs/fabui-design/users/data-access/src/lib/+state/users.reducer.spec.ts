import * as UsersActions from './users.actions';
import { UsersState, initialState, usersReducer } from './users.reducer';

describe('usersReducer', () => {
  it('returns the default state when the action is unknown', () => {
    const action = { type: 'NOOP' } as any;

    const state = usersReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('sets loading true and resets error on getUsers', () => {
    const priorState: UsersState = { users: [], loading: false, error: { message: 'Boom' } };

    const state = usersReducer(priorState, UsersActions.getUsers());

    expect(state).toEqual({ users: [], loading: true, error: null });
  });

  it('loads users on getUsersSuccess', () => {
    const users = [{ id: '1', name: 'Jane', email: 'jane@example.com' }];
    const priorState: UsersState = { users: [], loading: true, error: null };

    const state = usersReducer(priorState, UsersActions.getUsersSuccess({ users }));

    expect(state).toEqual({ users, loading: false, error: null });
  });

  it('captures error on getUsersFailure', () => {
    const error = { message: 'Boom' };
    const priorState: UsersState = { users: [], loading: true, error: null };

    const state = usersReducer(priorState, UsersActions.getUsersFailure({ error }));

    expect(state).toEqual({ users: [], loading: false, error });
  });
});
