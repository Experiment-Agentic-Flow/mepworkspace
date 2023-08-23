import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { combineLatest, Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map, takeWhile } from 'rxjs/operators';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AutoRenameFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  featureRefactorFavoriteTakeoff$: Observable<boolean>;
  alive = true;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  isAnnotationGroupUpdated$ = this.annotationsFacade.isAnnotationGroupUpdated$;
  isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
  currentAnnotationQuantities$ = this.annotationsFacade.currentAnnotationQuantities$;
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
  featureDevBreadcrumbs$: Observable<boolean>;
  featureDevRefactorTakeoff$: Observable<boolean>;
  featureDevRefactorAssemblyTakeoff$: Observable<boolean>;
  companySettings$: Observable<CompanySettings>;
  isDeleteTakeoffSagaEnabled$: Observable<boolean>;
  featureDevRefactorCustomTakeoff$: Observable<boolean>;
  featureLinkUnlinkAnnotation$: Observable<boolean>;
  isLinkedSuccessfully$: Observable<boolean>;
  linkErrorInformation$: Observable<{ errorMessage?: string }>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  isAutoRenameSnapshotPanelOpen$: Observable<boolean>;
  featureDevAutomaticFittingsPreview$: Observable<boolean>;

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  updateSelectedLineItemQuantity = (quantity: number) =>
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);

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
    private autoRenameFacade: AutoRenameFacade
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
    ]).pipe(
      takeWhile(() => this.alive),
      map(([isRootFoldersLoaded, estimateIndustry, featureData, applicationSettings, isNALicense]) => {
        const regionsIndustriesConfig = environment.workbenchRegionsIndustriesConfig.regionsIndustries;
        if (featureData.TruEst_CraftTableAssemblyTakeoff && isRootFoldersLoaded) {
          return this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            regionsIndustriesConfig,
            applicationSettings.region,
            [estimateIndustry]
          );
        }
        return isNALicense && estimateIndustry === DiscriminatorIndustry.Electrical;
      })
    );
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
    this.isAutoFittingsToggled$ = this.estimateTakeoffFacade.isAutoFittingsToggled$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.hvacIndustryEnabled$ = this.licenseFacade.featureHvacIndustry$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );

    this.featureRefactorFavoriteTakeoff$ = featureFlagData$.pipe(map((data) => data.TruEst_RefactorFavoriteTakeoff));

    this.featureDevRefactorTakeoff$ = this.licenseFacade.featureDevRefactorTakeoff$;
    this.featureDevRefactorAssemblyTakeoff$ = this.licenseFacade.featureDevRefactorAssemblyTakeoff$;
    this.isDeleteTakeoffSagaEnabled$ = this.licenseFacade.featureDeleteTakeoffSaga$;
    this.featureDevRefactorCustomTakeoff$ = this.licenseFacade.featureDevRefactorCustomTakeoff$;

    this.featureLinkUnlinkAnnotation$ = this.licenseFacade.featureLinkUnlinkAnnotation$;
    this.isLinkedSuccessfully$ = this.takeoffOrchestratorFacade.isLinkedSuccessfully$;
    this.linkErrorInformation$ = this.takeoffOrchestratorFacade.linkErrorInformation$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.isAutoRenameSnapshotPanelOpen$ = this.autoRenameFacade.isAutoRenameSnapshotPanelOpen$;
    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
  }

  updateSelectedAssemblyQuantities(assemblyLength: number, assemblyCount: number) {
    return this.estimateTakeoffFacade.updateSelectedAssemblyQuantities(assemblyLength, assemblyCount);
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
  }) {
    this.takeoffOrchestratorFacade.linkLineItemAnnotation(linkItem);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
