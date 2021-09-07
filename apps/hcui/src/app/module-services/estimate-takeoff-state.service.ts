import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, switchMap, takeWhile, withLatestFrom, filter } from 'rxjs/operators';
import {
  ContentProvider,
  DiscriminatorIndustry,
  Tier,
  WbsNode,
  WbsTreeFilter,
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
    //until tree ids are set on the estimate, the tree id will be selected from wbs reference data trees using the region, industry, tier and tree name (Pro is set to WorkBreakdown4 tree name as default)
    //TODO: HON-11026 - once the tree ids are set on the estimate, we should get the tree id/ids from the estimate => in this way we don't have to use the getWbsReferenceData selector as we already have the trees on the estimate
    this.regionIndustryReferenceTree$ = this.licenseFacade.featureWBS$.pipe(
      filter((isWbsFeatureFlag) => isWbsFeatureFlag),
      withLatestFrom(
        this.estimatesFacade.selectedEstimateRegion$,
        this.estimatesFacade.selectedEstimateIndustry$,
        this.licenseFacade.featureProWBS$,
        this.licenseFacade.featureProFixedWBS$
      ),
      takeWhile(() => this.alive),
      switchMap(([_, region, industry, featureProWBS, featureProFixedWBS]) => {
        let tier = Tier.Base;
        let treeName = 'Work Breakdown';

        if (featureProWBS && featureProFixedWBS) {
          tier = Tier.Pro;
          treeName = 'WorkBreakdown4';
        }

        const wbsTreeFilter: WbsTreeFilter = {
          region: region,
          industry: industry,
          tier: tier,
          treeName: treeName,
        };

        return this.wbsFacade.getWbsReferenceData(wbsTreeFilter);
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
