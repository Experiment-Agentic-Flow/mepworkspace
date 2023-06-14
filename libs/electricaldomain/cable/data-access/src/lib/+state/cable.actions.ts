import { createAction, props } from '@ngrx/store';
import { CableEntity } from './cable.models';

export const initCable = createAction('[Cable Page] Init');

export const loadCableSuccess = createAction('[Cable/API] Load Cable Success', props<{ cable: CableEntity[] }>());

export const loadCableFailure = createAction('[Cable/API] Load Cable Failure', props<{ error: any }>());
