import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { CompanySettings, ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, MeasurementSystem, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { StateService } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  assemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  contentProviders$: Observable<ContentProvider[]>;
  currencySymbol$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  isItemAdded$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  wbsLastCreatedNode$: Observable<WbsNode>;
  estimateReferenceTrees$: Observable<WbsReferenceData[]>;
  customerForest$: Observable<string>;
  nodesLoaded$: Observable<boolean>;
  userId$: Observable<string>;
  isAttachmentsSliderOpened$: Observable<boolean>;
  selectedDrawing$: Observable<Drawing>;
  isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  featureLineItemAttachments$: Observable<boolean>;
  estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  isAutomaticFittingsEnabled$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  selectedEstimateMeasurementSystem$: Observable<MeasurementSystem>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  currentAnnotation$: Observable<AnnotationGroup>;
  userName$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse>;
  featureDevBreadcrumbs$: Observable<boolean>;
  featureDevRefactorTakeoff$: Observable<boolean>;
  featureDevRefactorAssemblyTakeoff$: Observable<boolean>;
  companySettings$: Observable<CompanySettings>;
  featureLinkUnlinkAnnotation$: Observable<boolean>;
  featureTopazDiscoveryUK$: Observable<boolean>;
  isUnlinkedSuccessfully$: Observable<boolean>;
  isDeleteTakeoffSagaEnabled$: Observable<boolean>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  isLinkedSuccessfully$: Observable<boolean>;
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  unlinkErrorInformation$: Observable<{ errorMessage?: string }>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  featureRefactorFavoriteTakeoff$: Observable<boolean>;
  featureEditAssemblyAfterTO$: Observable<boolean>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade,
    private annotationsFacade: AnnotationsFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private projectsFacade: ProjectsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade
  ) {
    super();
    const featureFlagData$ = licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.favoritesContentProviders$ = this.contentProviderFactory.favoritesContentProviders$;
    this.assemblyFavoritesContentProviders$ = this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$;
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
    this.libraryContentProviders$ = this.contentProviderFactory.libraryContentProviders$;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;

    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.estimateIndustry$ = this.estimatesFacade.selectedEstimateIndustry$;
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.wbsLastCreatedNode$ = this.wbsFacade.lastCreatedNode$;

    this.estimateReferenceTrees$ = combineLatest([
      this.estimatesFacade.wbsTreeList$,
      this.wbsFacade.allWbsReferenceData$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([estimateWbsTreeList, allWbsReferenceData]) => {
        //return all reference data according to the tree ids from estimateWbsTreeList
        return allWbsReferenceData.filter((wbsReferenceData) =>
          estimateWbsTreeList.find((tree) => tree.id === wbsReferenceData.treeId)
        );
      })
    );

    this.customerForest$ = this.wbsFacade.customerForestId$;
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.isAttachmentsSliderOpened$ = this.estimatesFacade.isAttachmentsSliderOpened$;
    this.isDuplicateRowAuditTrailEnabled$ = this.licenseFacade.featureDuplicateRowAuditTrail$;

    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.featureLineItemAttachments$ = this.licenseFacade.featureLineItemAttachments$;
    this.estimateWbsTrees$ = this.estimatesFacade.wbsTreeList$;
    this.isAutomaticFittingsEnabled$ = this.licenseFacade.featureAutomaticFittings$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.selectedEstimatePhysicalDrawings$ = this.estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.selectedEstimateMeasurementSystem$ = this.estimatesFacade.selectedEstimateMeasurementSystem$;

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
        if (featureData.TruEst_CraftTableAssemblyTakeoff && isRootFoldersLoaded) {
          return this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            [estimateIndustry]
          );
        }
        return (
          (isNALicense && estimateIndustry === DiscriminatorIndustry.Electrical) ||
          (isUkLicense && estimateIndustry !== DiscriminatorIndustry.HVAC)
        );
      })
    );

    this.featureRefactorFavoriteTakeoff$ = featureFlagData$.pipe(map((flags) => flags.TruEst_RefactorFavoriteTakeoff));
    this.featureEditAssemblyAfterTO$ = featureFlagData$.pipe(map((flags) => flags.TruEst_DEV_EditAssemblyAfterTO));

    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.userName$ = this.mepAuthenticateFacade.userName$;

    this.hvacIndustryEnabled$ = this.licenseFacade.featureHvacIndustry$;
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );

    this.featureDevRefactorTakeoff$ = this.licenseFacade.featureDevRefactorTakeoff$;
    this.featureDevRefactorAssemblyTakeoff$ = this.licenseFacade.featureDevRefactorAssemblyTakeoff$;
    this.featureLinkUnlinkAnnotation$ = this.licenseFacade.featureLinkUnlinkAnnotation$;
    this.featureTopazDiscoveryUK$ = this.licenseFacade.featureTopazDiscoveryUK$;
    this.isUnlinkedSuccessfully$ = this.takeoffOrchestratorFacade.isUnlinkedSuccessfully$;
    this.isDeleteTakeoffSagaEnabled$ = this.licenseFacade.featureDeleteTakeoffSaga$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.isLinkedSuccessfully$ = this.takeoffOrchestratorFacade.isLinkedSuccessfully$;
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
    this.unlinkErrorInformation$ = this.takeoffOrchestratorFacade.unlinkErrorInformation$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.wbsFacade.loadNodes(treesInformation);
  }

  toggleAttachmentsSlider(isOpened: boolean) {
    this.estimatesFacade.toggleAttachmentsSlider(isOpened);
  }

  createLineItemsAnnotations(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    this.takeoffOrchestratorFacade.createLineItemsAnnotations(lineItems, annotationGroup);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.takeoffOrchestratorFacade.unlinkLineItemAnnotation(unlinkItem);
  }

  initializeGraphicalTakeoffStateForSaga() {
    this.graphicalTakeoffFacade.initializeStateForCreateLineItemsAnnotation();
  }

  startDeleteTakeoff(deleteItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string }) {
    this.takeoffOrchestratorFacade.startDeleteTakeoff(deleteItem);
  }

  createTakeoffHubConnection(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.createTakeoffHubConnection(estimateId, userId);
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.disconnectTakeoffHub(estimateId, userId);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
