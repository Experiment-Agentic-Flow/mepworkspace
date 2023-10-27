import { createAction, props } from '@ngrx/store';
import { LoadEntity } from './load.models';

export const initLoad = createAction('[Load Page] Init');

export const loadLoadSuccess = createAction('[Load/API] Load Load Success', props<{ load: LoadEntity[] }>());

export const loadLoadFailure = createAction('[Load/API] Load Load Failure', props<{ error: any }>());
