import { createAction, props } from '@ngrx/store';
import { User } from './users.models';

export const getUsers = createAction('[CorsaUsers] Get Users');
export const getUsersSuccess = createAction('[CorsaUsers] Get Users Success', props<{ users: User[] }>());
export const getUsersFailure = createAction('[CorsaUsers] Get Users Failure', props<{ error: any }>());
