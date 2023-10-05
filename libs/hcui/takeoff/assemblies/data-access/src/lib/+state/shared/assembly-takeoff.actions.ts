import { createAction, props } from '@ngrx/store';

export const takeoffAssembly  = createAction(
  '[Assembly Takeoff] Takeoff Assembly',
  props<{ catalog: string; itemId: string }>()
);