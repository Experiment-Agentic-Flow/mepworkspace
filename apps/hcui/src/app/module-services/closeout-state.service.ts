import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HideSystemsService } from '../services/hide-systems.service';
import { EstimateLineItemBreakdown, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  hideSystems$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateId$: Observable<string>;
  featureWbs$: Observable<boolean>;
  totalLabor$: Observable<number>;
  totalPrice$: Observable<number>;
  drawingBreakdowns$: Observable<EstimateLineItemBreakdown[]>;
  wbsBreakdowns$: Observable<EstimateLineItemBreakdown[]>;

  constructor(
    private hideSystemsService: HideSystemsService,
    private licenseFacade: LicenseFacade,
    private estimateExportFacade: EstimateExportFacade,
    private estimateFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {
    super();
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.selectedEstimate$ = this.estimateFacade.selectedEstimate$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.featureWbs$ = this.licenseFacade.featureWBS$;
    this.totalLabor$ = this.estimateTakeoffFacade.totalLabor$;
    this.totalPrice$ = this.estimateTakeoffFacade.totalPrice$;
    this.drawingBreakdowns$ = this.estimateTakeoffFacade.drawingBreakdowns$;
    this.wbsBreakdowns$ = this.estimateTakeoffFacade.wbsBreakdowns$;
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }

  loadTotalLaborFromEstimateLineItem(selectedEstimateId: string) {
    this.estimateTakeoffFacade.loadTotalLaborFromEstimateLineItem(selectedEstimateId);
  }

  loadTotalPriceFromEstimateLineItem(selectedEstimateId: string) {
    this.estimateTakeoffFacade.loadTotalPriceFromEstimateLineItem(selectedEstimateId);
  }

  loadLaborDetailFromEstimateLineItem(selectedEstimateId: string) {
    this.estimateTakeoffFacade.loadLaborDetailFromEstimateLineItem(selectedEstimateId);
  }
}
