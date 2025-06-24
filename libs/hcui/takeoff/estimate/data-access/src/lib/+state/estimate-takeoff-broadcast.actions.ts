import { createAction, props, union } from '@ngrx/store';

// TO DO:
// After TruEst_DEV_ScaleChange is deleted, this action class should be removed.
export const broadcastRefreshAuditTrailGrid = createAction('[EstimateTakeoff Broadcast] Refresh Audit Trail Grid');

export const broadcastRefreshDetailedAuditTrailGrid = createAction(
  '[EstimateTakeoff Broadcast] Refresh Detailed Audit Trail Grid',
  props<{ drawingId: string }>()
);

const estimateTakeoffBroadcastActions = union({
  broadcastRefreshAuditTrailGrid,
  broadcastRefreshDetailedAuditTrailGrid,
});

export type EstimateTakeoffBroadcastActionsUnion = typeof estimateTakeoffBroadcastActions;
