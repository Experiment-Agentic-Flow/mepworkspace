import { Signal } from '@angular/core';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

export abstract class TakeoffOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string);
  abstract updateTakeoffByScaleChange(
    estimateId: string,
    newScale: Scale,
    drawingId: string,
    scaleMultiplierRatio: number
  );
}
