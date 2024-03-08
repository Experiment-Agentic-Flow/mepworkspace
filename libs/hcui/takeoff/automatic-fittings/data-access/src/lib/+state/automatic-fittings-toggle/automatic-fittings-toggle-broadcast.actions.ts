import { createAction } from "@ngrx/store";

export const broadcastGenerateFittingsToggleInit = createAction(
    '[AutomaticFittings Broadcast] Generate Fittings Toggle Init'
  );

  export const broadcastGenerateFittingsToggled = createAction(
    '[AutomaticFittings Broadcast] Generate Fittings Toggled'
  );
