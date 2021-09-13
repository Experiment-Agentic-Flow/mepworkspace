import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, switchMap, takeWhile, withLatestFrom, filter } from 'rxjs/operators';
import {
  ContentProvider,
  DiscriminatorIndustry,
  WbsNode,
  WorkBreakdownTree,
} from '@hcworkspace/data-models/estimate-models';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  assemblyAddItemFavoritesContentProviders$: Observable<ContentProvider[]>;
  contentProviders$: Observable<ContentProvider[]>;
  currencySymbol$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  featureFavoriteListMgmt$: Observable<boolean>;
  isSwissRegion$: Observable<boolean>;
  featureWBS$: Observable<boolean>;
  isItemAdded$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  deletedWbsNodes$: Observable<WbsNode[]>;
  wbsLastCreatedNode$: Observable<WbsNode>;
  regionIndustryReferenceTree$: Observable<WbsReferenceData>;
  customerForest$: Observable<string>;
  nodesLoaded$: Observable<boolean>;
  userId$: Observable<string>;
  lastUsedNode$: Observable<WbsNode>;
  isManageWbsSliderOpened$: Observable<boolean>;
  isAttachmentsSliderOpened$: Observable<boolean>;
  featureServerSideCalculations$: Observable<boolean>;
  isEditCustomItemsEnabled$: Observable<boolean>;
  isCustomizeAssemblyEnabled$: Observable<boolean>;
  selectedDrawing$: Observable<Drawing>;
  featureNewApplicationNavigation$: Observable<boolean>;
  isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  featureLineItemAttachments$: Observable<boolean>;  
  isFeatureProWbsEnabled$: Observable<boolean>;
  estimateWbsReferenceTrees$: Observable<WorkBreakdownTree[]>;
  
  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.favoritesContentProviders$ = this.contentProviderFactory.favoritesContentProviders$;
    this.assemblyAddItemFavoritesContentProviders$ = this.contentProviderFactory.assemblyAddItemFavoritesContentProviders$;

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
    this.featureWBS$ = this.licenseFacade.featureWBS$;
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.deletedWbsNodes$ = this.wbsFacade.deletedWbsNodes$;
    this.wbsLastCreatedNode$ = this.wbsFacade.lastCreatedNode$;

    //observable used only in wbs-nodes-resolver
    //the treeId is taken from the first tree in the `estimateWbsTreeList`, because we do not have support for showing exteded WBS categories yet
    //for Base WBS, it will work as before - will have only one tree ("WorkbreakDown") as reference Tree
    this.regionIndustryReferenceTree$ = this.licenseFacade.featureWBS$.pipe(
      filter((isWbsFeatureFlag) => isWbsFeatureFlag),
      withLatestFrom(
        this.estimatesFacade.selectedEstimateRegion$,
        this.estimatesFacade.selectedEstimateIndustry$,
        this.estimatesFacade.wbsTreeList$
      ),
      takeWhile(() => this.alive),
      switchMap(([_, region, industry, estimateWbsTreeList]) => {
        return this.wbsFacade.getWbsReferenceDataByTreeId(estimateWbsTreeList[0].id).pipe(
          map((wbsData) => {
            const wbsReferenceData = <WbsReferenceData>{
              treeId: estimateWbsTreeList[0].id,
              treeName: estimateWbsTreeList[0].name,
              region: region,
              industry: industry,
              forestId: wbsData.forestId,
            };

            return wbsReferenceData;
          })
        );
      })
    );

    this.customerForest$ = this.wbsFacade.customerForestId$;
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.lastUsedNode$ = this.wbsFacade.lastUsedNode$;
    this.isManageWbsSliderOpened$ = this.wbsFacade.isManageWbsSliderOpened$;
    this.isAttachmentsSliderOpened$ = this.estimatesFacade.isAttachmentsSliderOpened$;
    this.featureFavoriteListMgmt$ = this.licenseFacade.featureFavoriteListMgmt$;
    this.featureServerSideCalculations$ = this.licenseFacade.featureServerSideCalculations$;
    this.isEditCustomItemsEnabled$ = this.licenseFacade.featureEditCustomItems$;
    this.isCustomizeAssemblyEnabled$ = this.licenseFacade.featureCustomizeAssembly$;
    this.isDuplicateRowAuditTrailEnabled$ = this.licenseFacade.featureDuplicateRowAuditTrail$

    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.featureLineItemAttachments$ = this.licenseFacade.featureLineItemAttachments$;

    this.isFeatureProWbsEnabled$ = this.licenseFacade.featureProWBS$;
    this.estimateWbsReferenceTrees$ = this.estimatesFacade.wbsTreeList$;   
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.wbsFacade.loadNodes(treesInformation);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.wbsFacade.toggleManageWbsSlider(isOpened);
  }

  toggleAttachmentsSlider(isOpened: boolean) {
    this.estimatesFacade.toggleAttachmentsSlider(isOpened);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
