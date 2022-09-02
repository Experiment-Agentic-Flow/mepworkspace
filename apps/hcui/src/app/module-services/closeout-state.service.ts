import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HideSystemsService } from '../services/hide-systems.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  allEstimates$: Observable<Estimate[]>;
  currency$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  hideSystems$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateId$: Observable<string>;
  estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  allDrawings$: Observable<Drawing[]>;

  constructor(
    private estimateExportFacade: EstimateExportFacade,
    private estimateFacade: HcuiEstimatesFacade,
    private hideSystemsService: HideSystemsService,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    super();
    this.allEstimates$ = this.estimateFacade.allEstimates$;
    this.currency$ = this.estimateFacade.currency$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.selectedEstimate$ = this.estimateFacade.selectedEstimate$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.estimateWbsTreeList$ = this.estimateFacade.wbsTreeList$;
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
  }
}
