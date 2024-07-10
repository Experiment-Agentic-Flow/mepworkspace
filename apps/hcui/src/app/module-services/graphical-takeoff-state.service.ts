import { Injectable } from '@angular/core';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType, DescriptionByTakeoffIds } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  isPrimaryDrawingDetachable$: Observable<boolean>;
  isPrimaryDrawingDetached$: Observable<boolean>;
  alive = true;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
  currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;
  annotationGroups$ = this.annotationsFacade.annotationGroups$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  featureAutomaticFittings$: Observable<boolean>;
  isAutoFittingsToggled$: Observable<boolean>;
  selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  userId$: Observable<string>;
  userName$: Observable<string>;
  companySettings$: Observable<CompanySettings>;
  linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  linkErrorInformation$: Observable<{ errorMessage?: string }>;
  linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  isAutoRenameSnapshotPanelOpen$: Observable<boolean>;
  featureDevEditAssemblyAfterTO$: Observable<boolean>;
  isLineItemReplaced$ = this.estimateTakeoffFacade.isLineItemReplaced$;

  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private notifyDetachedWindowService: NotifyDetachedWindowService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {
    super();

    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;

    this.linkSuccessResult$ = this.takeoffOrchestratorFacade.linkSuccessResult$;
    this.linkErrorInformation$ = this.takeoffOrchestratorFacade.linkErrorInformation$;
    this.linkAnnotation$ = this.estimateTakeoffFacade.linkAnnotation$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.isPrimaryDrawingDetached$ = this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$;
    this.isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
    this.featureDevEditAssemblyAfterTO$ = this.licenseFacade.featureDevEditAssemblyAfterTO$;
  }

  startDeleteTakeoff(deleteItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string }) {
    return this.takeoffOrchestratorFacade.startDeleteTakeoff(deleteItem);
  }

  createTakeoffHubConnection(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.createTakeoffHubConnection(estimateId, userId);
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.disconnectTakeoffHub(estimateId, userId);
  }

  notifyActiveAnnotationsUpdated() {
    this.notifyDetachedWindowService.notifyActiveAnnotationsUpdated();
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
  }) {
    this.takeoffOrchestratorFacade.linkLineItemAnnotation(linkItem);
  }

  updateScale(drawingId, scaleMultiplier) {
    this.takeoffOrchestratorFacade.updateScale(drawingId, scaleMultiplier);
  }

  updateDescriptionsByTakeoffIds(actionPayload: DescriptionByTakeoffIds) {
    return this.annotationsFacade.updateDescriptionsByTakeoffIds([actionPayload]);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
