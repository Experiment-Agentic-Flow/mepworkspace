import { Signal } from '@angular/core';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { Observable } from 'rxjs';

export abstract class TakeoffOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract isUnlinkedSuccessfully$: Observable<boolean>;
  abstract linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract unlinkErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract updateScaleInformation$: Observable<{ success: boolean }>;

  abstract createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string);
  // abstract updateTakeoffByScaleChange(
  //   estimateId: string,
  //   newScale: Scale,
  //   drawingId: string,
  //   scaleMultiplierRatio: number
  // );
  abstract startDeleteTakeoff(deleteItems: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string });
  abstract unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string });
}
