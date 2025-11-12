import { Signal } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class TakeoffOrchestratorApi {
  abstract transactionIdSignal: Signal<string>;
  abstract isUnlinkedSuccessfully$: Observable<boolean>;
  abstract linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    measurementId: string;
    itemDescription: string;
  }>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract linkErrorInformation$: Observable<{ linkErrorInformation: { errorMessage?: string } }>;
  abstract unlinkErrorInformation$: Observable<{ unlinkErrorInformation: { errorMessage?: string } }>;
  abstract updateTakeoffByScaleChangeSuccess$: Observable<{ drawingId: string }>;
  abstract isChangeScaleInProgress: Signal<boolean>;
  abstract updateTakeoffSuccess$: Observable<{ estimateLineItemIds: string[] }>;

  abstract createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string);
  abstract startDeleteTakeoff(deleteItems: {
    estimateLineItemIdList: string[];
    annotationGroupIdList: string[];
    estimateId: string;
  });
  abstract unlinkLineItemAnnotation(unlinkItem: {
    estimateLineItemId: string;
    estimateId: string;
    annotationGroupId: string;
  });
  abstract setTakeoffAnnotationGroups(annotationGroups: AnnotationGroup[]);
}
