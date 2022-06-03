import { DescriptionByTakeoffIds, TakeOffIdsByDrawingId } from '@hcworkspace/shared/annotations/model';
import { NOTIFICATION_COMMANDS } from './notification-commands';

export type SentNotificationMessage =
  | {
      action: NOTIFICATION_COMMANDS.connectionReady;
      actionParams: {};
    }
  | {
      action: NOTIFICATION_COMMANDS.scaleChanged;
      actionParams: { drawingId: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.updateTakeoffData;
      actionParams: {
        takeoffId: string;
        measurements: {
          measurementId: string;
          pointCount: number;
          segmentCount: number;
          length: number;
          uom: string;
          area: number;
        }[];
      }[];
    }
  | {
      action: NOTIFICATION_COMMANDS.setDrawingActive;
      actionParams: { drawingId: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.cancelTakeoff;
      actionParams: {};
    }
  | {
      action: NOTIFICATION_COMMANDS.selectTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.setDrawingDeleted;
      actionParams: {
        drawingId: string;
        deleted: boolean;
        message: string;
      };
    };

export type ReceivedNotificationMessage =
  | {
      action: NOTIFICATION_COMMANDS.addTakeoff;
      actionParams: {
        takeoffId: string;
        takeoffMode: string;
        drawingId: string;
        systemId: string;
        systemName: string;
      };
    }
  | {
      action: NOTIFICATION_COMMANDS.cancelTakeoff;
      actionParams: { takeoffId: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.enableTakeoffEditing;
      actionParams?: any;
    }
  | {
      action: NOTIFICATION_COMMANDS.disableTakeoffEditing;
      actionParams?: any;
    }
  | {
      action: NOTIFICATION_COMMANDS.updateAccessToken;
      actionParams: { accessToken: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.updateJob;
      actionParams: {
        id: string;
        name: string;
        systemOfMeasurement: string;
        industry: string;
      };
    }
  | {
      action: NOTIFICATION_COMMANDS.setDrawingActive;
      actionParams: { drawingId: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.setJobActive;
      actionParams: {
        id: string;
        filterJobId?: string;
        filterJobName?: string;
      };
    }
  | {
      action: NOTIFICATION_COMMANDS.softDeleteTakeoffsOnDrawings;
      actionParams: TakeOffIdsByDrawingId[];
    }
  | {
      action: NOTIFICATION_COMMANDS.softDeleteTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.restoreTakeoffsOnDrawings;
      actionParams: TakeOffIdsByDrawingId[];
    }
  | {
      action: NOTIFICATION_COMMANDS.restoreTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.unlinkTakeoff;
      actionParams: { takeoffId: string; measurementId: string };
    }
  | {
      action: NOTIFICATION_COMMANDS.selectTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.filterTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.updateDescriptionsByTakeoffIds;
      actionParams: DescriptionByTakeoffIds[];
    }
  | {
      action: NOTIFICATION_COMMANDS.updateDescription;
      actionParams: {
        takeoffId: string;
        description: string;
      };
    }
  | {
      action: NOTIFICATION_COMMANDS.deleteMeasurement;
      actionParams: { measurementIds: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.restoreMeasurement;
      actionParams: { measurementIds: string[] };
    }
  | {
      action: NOTIFICATION_COMMANDS.rejectDrawingDelete;
      actionParams: {
        drawingId: string;
        message: string;
      };
    }
  | {
      action: NOTIFICATION_COMMANDS.refresh;
      actionParams: {
        type: RefreshType;
      };
    };

export enum RefreshType {
  Unknown = 'unknown',
  Drawings = 'drawings',
}
