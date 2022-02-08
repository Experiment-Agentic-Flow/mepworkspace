import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, takeWhile, filter } from 'rxjs/operators';
import {
  ContentProvider,
  DiscriminatorIndustry,
  EstimateLineItem,
  PhysicalDrawing,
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
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  assemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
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
  isManageWbsSliderOpened$: Observable<boolean>;
  isAttachmentsSliderOpened$: Observable<boolean>;
  featureServerSideCalculations$: Observable<boolean>;
  selectedDrawing$: Observable<Drawing>;
  isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  featureLineItemAttachments$: Observable<boolean>;
  featureReplaceLineItem$: Observable<boolean>;
  estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  isAutomaticFittingsEnabled$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  isLengthCountAssembliesEnabled$: Observable<boolean>;
  selectedLineItem$: Observable<EstimateLineItem>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.favoritesContentProviders$ = this.contentProviderFactory.favoritesContentProviders$;
    this.assemblyFavoritesContentProviders$ = this.contentProviderFactory.assemblyFavoritesContentProviders$;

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
    this.isManageWbsSliderOpened$ = this.wbsFacade.isManageWbsSliderOpened$;
    this.isAttachmentsSliderOpened$ = this.estimatesFacade.isAttachmentsSliderOpened$;
    this.featureServerSideCalculations$ = this.licenseFacade.featureServerSideCalculations$;
    this.isDuplicateRowAuditTrailEnabled$ = this.licenseFacade.featureDuplicateRowAuditTrail$;

    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.featureLineItemAttachments$ = this.licenseFacade.featureLineItemAttachments$;
    this.featureReplaceLineItem$ = this.licenseFacade.featureReplaceLineItem$;
    this.estimateWbsTrees$ = this.estimatesFacade.wbsTreeList$;
    this.isAutomaticFittingsEnabled$ = this.licenseFacade.featureAutomaticFittings$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.selectedEstimatePhysicalDrawings$ = this.estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.isLengthCountAssembliesEnabled$ = this.licenseFacade.featureLengthCountAssemblies$;
    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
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

  clearSelectedLineItem() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
