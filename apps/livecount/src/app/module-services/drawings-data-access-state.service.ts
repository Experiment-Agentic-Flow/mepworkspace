import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { environment } from '../../environments/environment';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  isometricScale$: Observable<boolean>;
  enableNewScales$: Observable<boolean>;
  enableAutoCount$: Observable<boolean>;

  constructor(private estimatesFacade: HcuiEstimatesFacade, private licenseFacade: LicenseFacade) {
    super();
    const environmentFeatures = environment.features;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));
    this.enableNewScales$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales)
    );
    this.enableAutoCount$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AutoCount || environmentFeatures.autoCountTool)
    );
  }
}
