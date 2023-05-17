import { createAction, props, union } from '@ngrx/store';
import { TokenConfig, ExplorerConfig } from '@hcworkspace/fmsconnect/model';

export const setExplorerConfig = createAction(
  '[Fmsconnect] Set Explorer Configuration', 
  props<{ explorerConfig: ExplorerConfig }>()
);

export const setTokenConfig = createAction(
  '[Fmsconnect] Set Token Configuration', 
  props<{ tokenConfig: TokenConfig }>()
);

const fmsconnectActions = union({
  setExplorerConfig,
  setTokenConfig
});

export type FmsconnectActionsUnion = typeof fmsconnectActions;