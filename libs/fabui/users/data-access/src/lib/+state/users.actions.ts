import { createAction, props } from '@ngrx/store';
import { User } from './users.models';

export const getUsers = createAction('[FabUsers] Get Users');
export const getUsersSuccess = createAction('[FabUsers] Get Users Success', props<{ users: User[] }>());
export const getUsersFailure = createAction('[FabUsers] Get Users Failure', props<{ error: any }>());
