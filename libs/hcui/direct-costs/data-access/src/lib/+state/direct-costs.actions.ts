import { createAction, props, union } from '@ngrx/store';

export const togglePanel = createAction('[Direct Costs] Toggle Panel', props<{ opened: boolean }>());

const directCostsActions = union({
  togglePanel,
});

export type DirectCostsActionsUnion = typeof directCostsActions;
