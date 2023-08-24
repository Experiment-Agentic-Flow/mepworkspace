import { Observable } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract isAnnotationGroupUpdated$: Observable<boolean>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currentAnnotationQuantities$;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract isAutoFittingsToggled$: Observable<boolean>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
  abstract featureDevBreadcrumbs$: Observable<boolean>;
  abstract featureDevRefactorTakeoff$: Observable<boolean>;
  abstract featureDevRefactorAssemblyTakeoff$: Observable<boolean>;
  abstract isDeleteTakeoffSagaEnabled$: Observable<boolean>;
  abstract featureDevRefactorCustomTakeoff$:  Observable<boolean>;
  abstract featureLinkUnlinkAnnotation$: Observable<boolean>;
  abstract isLinkedSuccessfully$: Observable<boolean>;
  abstract linkErrorInformation$: Observable<{ errorMessage?: string; }>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string; }>;
  abstract featureRefactorFavoriteTakeoff$:  Observable<boolean>;
  abstract isAutoRenameSnapshotPanelOpen$:  Observable<boolean>;
  abstract featureDevAutomaticFittingsPreview$: Observable<boolean>;

  abstract cancelCurrentTakeoff();
  abstract createAnnotationGroup(payload: any);
  abstract clearSelectedLineItem();
  abstract notifyActiveAnnotationsUpdated();
  abstract resetCurrentTakeoff();
  abstract updateSelectedLineItemQuantity(quantity: number);
  abstract updateSelectedAssemblyQuantities(assemblyLength: number, assemblyCount: number);
  abstract startDeleteTakeoff(deleteItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string });
  abstract createTakeoffHubConnection(estimateId: string, userId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string);
  abstract linkLineItemAnnotation(linkItem: { estimateLineItemId: string, annotationGroupId: string, estimateId: string, count: number, length: number });
}
