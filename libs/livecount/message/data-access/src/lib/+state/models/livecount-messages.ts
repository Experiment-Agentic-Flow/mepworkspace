import { DescriptionByTakeoffIds, TakeOffIdsByDrawingId } from '@hcworkspace/shared/estimating/annotations/model';
import { LiveCountMessageName } from './livecount-message-names';

export type SentLiveCountMessage =
  | {
      action: LiveCountMessageName.connectionReady;
      actionParams: {};
    }
  | {
      action: LiveCountMessageName.scaleChanged;
      actionParams: { drawingId: string };
    }
  | {
      action: LiveCountMessageName.updateTakeoffData;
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
      action: LiveCountMessageName.setDrawingActive;
      actionParams: { drawingId: string };
    }
  | {
      action: LiveCountMessageName.cancelTakeoff;
      actionParams: {};
    }
  | {
      action: LiveCountMessageName.selectTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: LiveCountMessageName.setDrawingDeleted;
      actionParams: {
        drawingId: string;
        deleted: boolean;
        message: string;
      };
    };

export type ReceivedLiveCountMessage =
  | {
      action: LiveCountMessageName.addTakeoff;
      actionParams: {
        takeoffId: string;
        takeoffMode: string;
        drawingId: string;
        systemId: string;
        systemName: string;
      };
    }
  | {
      action: LiveCountMessageName.cancelTakeoff;
      actionParams: { takeoffId: string };
    }
  | {
      action: LiveCountMessageName.enableTakeoffEditing;
      actionParams?: any;
    }
  | {
      action: LiveCountMessageName.disableTakeoffEditing;
      actionParams?: any;
    }
  | {
      action: LiveCountMessageName.updateAccessToken;
      actionParams: { accessToken: string };
    }
  | {
      action: LiveCountMessageName.updateJob;
      actionParams: {
        id: string;
        name: string;
        systemOfMeasurement: string;
        industry: string;
      };
    }
  | {
      action: LiveCountMessageName.setDrawingActive;
      actionParams: { drawingId: string };
    }
  | {
      action: LiveCountMessageName.setJobActive;
      actionParams: {
        id: string;
        filterJobId?: string;
        filterJobName?: string;
      };
    }
  | {
      action: LiveCountMessageName.softDeleteTakeoffsOnDrawings;
      actionParams: TakeOffIdsByDrawingId[];
    }
  | {
      action: LiveCountMessageName.softDeleteTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: LiveCountMessageName.restoreTakeoffsOnDrawings;
      actionParams: TakeOffIdsByDrawingId[];
    }
  | {
      action: LiveCountMessageName.restoreTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: LiveCountMessageName.unlinkTakeoff;
      actionParams: { takeoffId: string; measurementId: string };
    }
  | {
      action: LiveCountMessageName.selectTakeoff;
      actionParams: { takeoffId: string[]; drawingId?: string };
    }
  | {
      action: LiveCountMessageName.filterTakeoff;
      actionParams: { takeoffId: string[] };
    }
  | {
      action: LiveCountMessageName.updateDescriptionsByTakeoffIds;
      actionParams: DescriptionByTakeoffIds[];
    }
  | {
      action: LiveCountMessageName.updateDescription;
      actionParams: {
        takeoffId: string;
        description: string;
      };
    }
  | {
      action: LiveCountMessageName.deleteMeasurement;
      actionParams: { measurementIds: string[] };
    }
  | {
      action: LiveCountMessageName.restoreMeasurement;
      actionParams: { measurementIds: string[] };
    }
  | {
      action: LiveCountMessageName.rejectDrawingDelete;
      actionParams: {
        drawingId: string;
        message: string;
      };
    }
  | {
      action: LiveCountMessageName.refresh;
      actionParams: {
        type: RefreshType;
      };
    };

export enum RefreshType {
  Unknown = 'unknown',
  Drawings = 'drawings',
}
