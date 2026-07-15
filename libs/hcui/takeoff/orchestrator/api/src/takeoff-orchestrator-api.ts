import { Signal } from '@angular/core';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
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
  abstract linkErrorInformation$: Observable<void>;
  abstract unlinkErrorInformation$: Observable<void>;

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

  abstract linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    measurementId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
    drawingId: string;
    annotationGroupsToSave?: AnnotationGroup[];
  });
  
  abstract setTakeoffAnnotationGroups(annotationGroups: TakeoffAnnotationGroup[]);
}
