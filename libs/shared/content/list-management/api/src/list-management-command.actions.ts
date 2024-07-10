import { createAction, props } from "@ngrx/store";

const loadCustomData = createAction(
  '[List Management/api] Load Custom Data',
  props<{ topazIds: string[] }>()
);

export const ListManagementCommand = {
  loadCustomData,
};
