import { createAction, union } from '@ngrx/store';

export const broadcastRefreshAuditTrailGrid = createAction('[EstimateTakeoff Broadcast] Refresh Audit Trail Grid');

const estimateTakeoffBroadcastActions = union({
  broadcastRefreshAuditTrailGrid
});

export type EstimateTakeoffBroadcastActionsUnion = typeof estimateTakeoffBroadcastActions;
