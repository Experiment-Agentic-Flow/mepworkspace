import { createAction, props, union } from '@ngrx/store';
import { TokenConfig, ExplorerConfig } from '@hcworkspace/fmsconnect/model';

export const setExplorerConfig = createAction(
  '[Fmsconnect] Set Explorer Configuration', 
  props<{ explorerConfig: ExplorerConfig }>()
);

const fmsconnectActions = union({
  setExplorerConfig,
});

export type FmsconnectActionsUnion = typeof fmsconnectActions;