import { createAction, props } from '@ngrx/store';

export const fabDesignSetLayoutMenuVisibility = createAction(
  '[FabDesign Layout] Set Layout Menu',
  props<{ isVisible: boolean }>()
);
