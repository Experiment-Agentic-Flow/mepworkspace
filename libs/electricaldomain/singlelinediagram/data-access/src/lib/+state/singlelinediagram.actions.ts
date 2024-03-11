import { createAction, props } from '@ngrx/store';
import { SinglelinediagramEntity } from './singlelinediagram.models';

export const initSinglelinediagram = createAction('[Singlelinediagram Page] Init');

export const loadSinglelinediagramSuccess = createAction(
  '[Singlelinediagram/API] Load Singlelinediagram Success',
  props<{ singlelinediagram: SinglelinediagramEntity[] }>()
);

export const loadSinglelinediagramFailure = createAction(
  '[Singlelinediagram/API] Load Singlelinediagram Failure',
  props<{ error: any }>()
);
