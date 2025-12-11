import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const broadcastAddConnector = createAction(
  '[Automatic Fittings Broadcast] Add Connector',
  props<{
    connector: LengthTakeoffCircleAnnotation;
    lineSegment: LengthTakeoffLineAnnotation;
    groupInformation: { id: string; description: string };
  }>()
);

export const broadcastRemoveLastConnector = createAction(
  '[Automatic Fittings Broadcast] Remove Last Connector',
  props<{ hasBend: boolean; connectorId?: string; lineId?: string }>()
);

export const broadcastClearSolutions = createAction('[Automatic Fittings Broadcast] Clear Solutions');
