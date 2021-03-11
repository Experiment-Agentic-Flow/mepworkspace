import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, switchMap, takeWhile, withLatestFrom,filter } from 'rxjs/operators';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { WbsFacade, WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  alive = true;

  accessToken$: Observable<string>;
  contentProviders$: Observable<ContentProvider[]>;
  currencySymbol$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureWBS$: Observable<boolean>;
  isItemAdded$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  wbsLastCreatedNode$: Observable<WbsNode>;
  regionIndustryReferenceTreeId$: Observable<string>;
  customerForest$: Observable<string>;
  nodesLoaded$: Observable<boolean>;
  estimateLineItemToDelete$: Observable<string>; 

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade,
    private annotationsFacade: AnnotationsFacade, 
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.estimateLineItemToDelete$ = this.annotationsFacade.estimateLineItemToDelete$;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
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
    this.wbsLastCreatedNode$ = this.wbsFacade.lastCreatedNode$;
    this.regionIndustryReferenceTreeId$ = this.licenseFacade.featureWBS$.pipe(
      filter((isWbsFeatureFlag) => isWbsFeatureFlag),
      withLatestFrom(this.estimatesFacade.selectedEstimateRegion$, this.estimatesFacade.selectedEstimateIndustry$),
      takeWhile(() => this.alive),
      switchMap(([_, region, industry]) => {
        return this.wbsFacade
          .getWbsReferenceData(region, industry, 'Work Breakdown')
          .pipe(map((referenceTree) => referenceTree.treeId));
      })
    );
    this.customerForest$ = this.wbsFacade.customerForestId$;
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;
  }

  prepareWbsNodeCreation(nodeName: string) {
    this.wbsFacade.prepareNodeCreation(nodeName);
  }

  loadNodes(forestId: string, treeId: string) {
    this.wbsFacade.loadNodes(forestId, treeId);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  setDeleteEstimateLineItemComplete(){
    this.annotationsFacade.setDeleteEstimateLineItemComplete();
  }
}
