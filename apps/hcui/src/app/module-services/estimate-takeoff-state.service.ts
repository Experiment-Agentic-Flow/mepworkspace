import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import {
  Catalog,
  CompanySettings,
  ContentProvider,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, MeasurementSystem, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { StateService } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable, combineLatest } from 'rxjs';
import { filter, map, switchMap, takeWhile } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  isPrimaryDrawingDetached$: Observable<boolean>;
  isPrimaryDrawingDetachable$: Observable<boolean>;
  alive = true;
  allActiveDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  contentProviders$: Observable<ContentProvider[]>;
  contentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currencySymbol$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  isItemAdded$: Observable<boolean>;
  wbsNodes$: Observable<WbsNode[]>;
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
  userName$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse>;
  companySettings$: Observable<CompanySettings>;
  isUnlinkedSuccessfully$: Observable<boolean>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  unlinkErrorInformation$: Observable<{ errorMessage?: string }>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  featureDevEditAssemblyAfterTO$: Observable<boolean>;
  featureSaveEditedAssembly$: Observable<boolean>;
  isFavoritesNewUXEnabled$: Observable<boolean>;
  featureAutomaticFittings$: Observable<boolean>;
  isAnnotationGroupUpdated$: Observable<boolean>;
  updateScaleInformation$: Observable<{ success: boolean }>;
  isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
  isTopazExtendedAttributesEnabled$: Observable<boolean>;
  isTopazDiscoveryNaMechEnabled$: Observable<boolean>;
  currentAnnotationLinkedQty$: Observable<Quantities>;
  featureEstimateLevelWBS$: Observable<boolean>;
  featureRecommendedTakeoff$ = this.licenseFacade.featureDevRecommendedTakeoff$;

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
    private assembliesFacade: AssembliesFacade,
    private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.contentProviderConfigs$ = combineLatest([
      this.licenseFacade.featureItemLibraryNew$,
      this.estimatesFacade.selectedEstimate$,
    ]).pipe(
      switchMap(([isItemLibraryNew, selectedEstimate]) => {
        if (isItemLibraryNew) {
          const searchConfigs = this.contentProviderFactory.contentProviders$.pipe(
            map((providers) =>
              providers
                .filter(
                  (provider) =>
                    provider.providerKey !== Catalog.ItemLibrary && provider.providerKey !== Catalog.Assemblies
                )
                .map((provider) => provider.contentSearchConfig)
            )
          );
          const itemLibrarySearchConfig = this.itemLibrarySearchConfigFactory
            .getSearchConfig()
            .pipe(map((searchConfig) => [searchConfig]));

          return combineLatest([searchConfigs, itemLibrarySearchConfig]).pipe(
            map(([config1, config2]) => [...config1, ...config2])
          );
        } else {
          return this.contentProviderFactory.contentProviders$.pipe(
            map((providers) =>
              providers
                .filter((provider) => provider.providerKey !== Catalog.Assemblies)
                .map((provider) => provider.contentSearchConfig)
            )
          );
        }
      })
    );
    this.favoritesContentProviders$ = this.contentProviderFactory.favoritesContentProviders$;
    this.assemblyFavoritesContentProviderConfigs$ = combineLatest([
      this.licenseFacade.featureDevFavouritesNewUX$,
      this.estimatesFacade.selectedEstimate$,
    ]).pipe(
      switchMap(([isFavouritesNewUX, selectedEstimate]) => {
        const searchConfigs = isFavouritesNewUX
          ? this.favoriteListsSearchConfigFactory
              .getSearchConfig(
                selectedEstimate.region,
                Object.values(Catalog).filter(
                  (value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary
                )
              )
              .pipe(map((searchConfig) => [searchConfig]))
          : this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$.pipe(
              map((providers) => providers.map((provider) => provider.contentSearchConfig))
            );

        return searchConfigs;
      })
    );
    this.libraryContentProviders$ = this.contentProviderFactory.libraryContentProviders$;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.allActiveDrawings$ = this.drawingFacade.allActiveDrawings$;
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;

    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.estimateIndustry$ = this.estimatesFacade.selectedEstimateIndustry$;
    this.wbsNodes$ = this.wbsFacade.wbsNodes$;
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
      this.applicationSettingsFacade.applicationSettings$,
      this.licenseFacade.isNALicenseFlag$,
      this.licenseFacade.isUkLicenseFlag$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([isRootFoldersLoaded, estimateIndustry, applicationSettings, isNALicense, isUkLicense]) => {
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
            (estimateIndustry === DiscriminatorIndustry.Electrical ||
              estimateIndustry === DiscriminatorIndustry.Mechanical))
        );
      })
    );

    this.featureDevEditAssemblyAfterTO$ = this.licenseFacade.featureFlagData$.pipe(
      map((flags) => flags.TruEst_DEV_EditAssemblyAfterTO)
    );
    this.featureSaveEditedAssembly$ = this.licenseFacade.featureDevSaveEditedAssembly$;
    this.isFavoritesNewUXEnabled$ = this.licenseFacade.featureDevFavouritesNewUX$;

    this.userName$ = this.mepAuthenticateFacade.userName$;

    this.hvacIndustryEnabled$ = this.licenseFacade.featureHvacIndustry$;
    this.selectedProject$ = this.projectsFacade.selectedProject$;

    this.isUnlinkedSuccessfully$ = this.takeoffOrchestratorFacade.isUnlinkedSuccessfully$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.linkSuccessResult$ = this.takeoffOrchestratorFacade.linkSuccessResult$;
    this.unlinkErrorInformation$ = this.takeoffOrchestratorFacade.unlinkErrorInformation$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;

    this.updateScaleInformation$ = this.takeoffOrchestratorFacade.updateScaleInformation$;

    this.isPrimaryDrawingDetached$ = this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$;
    this.isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
    this.isAnnotationGroupUpdated$ = this.annotationsFacade.isAnnotationGroupUpdated$;
    this.currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;

    this.isTopazExtendedAttributesEnabled$ = this.licenseFacade.featureTopazExtendedAttributes$;
    this.isTopazDiscoveryNaMechEnabled$ = this.licenseFacade.featureDevTopazDiscoveryNAMech$;

    this.featureEstimateLevelWBS$ = this.licenseFacade.featureEstimateLevelWBS$;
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

  combinePrimaryDrawing() {
    this.splitPrimaryDrawingFacade.combinePrimaryDrawing();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
