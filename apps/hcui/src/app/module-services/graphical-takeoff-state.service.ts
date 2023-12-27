import { Injectable } from '@angular/core';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { DescriptionByTakeoffIds } from '@hcworkspace/shared/estimating/annotations/model';
import { AutoRenameFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  isPrimaryDrawingDetachable$: Observable<boolean>;
  isPrimaryDrawingDetached$: Observable<boolean>;
  alive = true;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  isAnnotationGroupUpdated$ = this.annotationsFacade.isAnnotationGroupUpdated$;
  isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
  selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
  currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;
  annotationGroups$ = this.annotationsFacade.annotationGroups$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  featureAutomaticFittings$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  isAutoFittingsToggled$: Observable<boolean>;
  selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  userId$: Observable<string>;
  userName$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;
  companySettings$: Observable<CompanySettings>;
  linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  linkErrorInformation$: Observable<{ errorMessage?: string }>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  isAutoRenameSnapshotPanelOpen$: Observable<boolean>;
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  featureDevEditAssemblyAfterTO$: Observable<boolean>;
  featureSaveEditedAssembly$: Observable<boolean>;
  isLineItemReplaced$ = this.estimateTakeoffFacade.isLineItemReplaced$;
  updateScaleSuccess$ = this.takeoffOrchestratorFacade.updateScaleSuccess$;

  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private notifyDetachedWindowService: NotifyDetachedWindowService,
    private assembliesFacade: AssembliesFacade,
    private autoRenameFacade: AutoRenameFacade,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {
    super();
    const featureFlagData$ = licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;

    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.isAssembliesTakeoffEnabled$ = combineLatest([
      this.assembliesFacade.isRootFoldersLoaded$,
      this.estimatesFacade.selectedEstimateIndustry$,
      featureFlagData$,
      this.applicationSettingsFacade.applicationSettings$,
      this.licenseFacade.isNALicenseFlag$,
      this.licenseFacade.isUkLicenseFlag$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([isRootFoldersLoaded, estimateIndustry, featureData, applicationSettings, isNALicense, isUkLicense]) => {
        if (isRootFoldersLoaded) {
          return this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            [estimateIndustry]
          );
        }
        return (
          (isNALicense && estimateIndustry === DiscriminatorIndustry.Electrical) ||
          (isUkLicense &&
            featureData.TruEst_DEV_Assemblies_UK &&
            (estimateIndustry === DiscriminatorIndustry.Electrical ||
              estimateIndustry === DiscriminatorIndustry.Mechanical))
        );
      })
    );
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.hvacIndustryEnabled$ = this.licenseFacade.featureHvacIndustry$;

    this.linkSuccessResult$ = this.takeoffOrchestratorFacade.linkSuccessResult$;
    this.linkErrorInformation$ = this.takeoffOrchestratorFacade.linkErrorInformation$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.isAutoRenameSnapshotPanelOpen$ = this.autoRenameFacade.isAutoRenameSnapshotPanelOpen$;
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
    this.isPrimaryDrawingDetached$ = this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$;
    this.isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
    this.featureDevEditAssemblyAfterTO$ = this.licenseFacade.featureDevEditAssemblyAfterTO$;
    this.featureSaveEditedAssembly$ = this.licenseFacade.featureDevSaveEditedAssembly$;    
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
