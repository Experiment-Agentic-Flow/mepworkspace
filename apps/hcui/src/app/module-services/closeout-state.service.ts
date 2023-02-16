import { Injectable } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { HideSystemsService } from '../services/hide-systems.service';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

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
  selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  featureDevBreadcrumbs$: Observable<boolean>;

  constructor(
    private estimateExportFacade: EstimateExportFacade,
    private estimateFacade: HcuiEstimatesFacade,
    private hideSystemsService: HideSystemsService,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    super();
    const featureFlagData$ = licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.allEstimates$ = this.estimateFacade.allEstimates$;
    this.currency$ = this.estimateFacade.currency$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.selectedEstimate$ = this.estimateFacade.selectedEstimate$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.estimateWbsTreeList$ = this.estimateFacade.wbsTreeList$;
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.selectedEstimatePhysicalDrawings$ = this.estimateFacade.selectedEstimatePhysicalDrawings$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
  }
}
