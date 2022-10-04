import { Observable } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  ContentProvider,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract favoritesContentProviders$: Observable<ContentProvider[]>;
  abstract assemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract estimateIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureLineItemAttachments$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract wbsLastCreatedNode$: Observable<WbsNode>;
  abstract estimateReferenceTrees$: Observable<WbsReferenceData[]>;
  abstract customerForest$: Observable<string>;
  abstract nodesLoaded$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract isAttachmentsSliderOpened$: Observable<boolean>;
  abstract featureServerSideCalculations$: Observable<boolean>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  abstract estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  abstract isAutomaticFittingsEnabled$: Observable<boolean>;
  abstract isDevAutomaticFittings$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  abstract selectedEstimateMeasurementSystem$: Observable<MeasurementSystem>;
  abstract splitPriceAndLaborUnitEnabled$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract isDevAddTakeoffSagaEnabled$: Observable<boolean>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract userName$: Observable<string>;

  abstract getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]>;
  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]);
  abstract toggleAttachmentsSlider(isOpened: boolean);
  abstract saveTakeoff(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup);
}
