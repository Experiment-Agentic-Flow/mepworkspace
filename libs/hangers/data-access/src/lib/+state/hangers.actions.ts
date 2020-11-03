import { createAction, props } from '@ngrx/store';
import { HangersEntity } from './hangers.models';

export const loadHangers = createAction('[Hangers] Load Hangers');

export const loadHangersSuccess = createAction('[Hangers] Load Hangers Success', props<{ hangers: HangersEntity[] }>());

export const loadHangersFailure = createAction('[Hangers] Load Hangers Failure', props<{ error: any }>());
