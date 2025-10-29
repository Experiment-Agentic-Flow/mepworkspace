import { createAction, props } from '@ngrx/store';

export const broadcastSetAutoFittingsSupported = createAction(
  '[AutomaticFittings Broadcast] Set Auto Fittings Supported',
  props<{ isSupported: boolean }>()
);

export const broadcastGenerateFittingsToggled = createAction('[AutomaticFittings Broadcast] Generate Fittings Toggled');
