import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

export abstract class TakeoffOrchestratorApi {
  abstract createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string);
  abstract updateTakeoffByScaleChange(newScale: Scale, drawingId: string, scaleMultiplierRatio: number);
  abstract getTransactionId(): string;
}
