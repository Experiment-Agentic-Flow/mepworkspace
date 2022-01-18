import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  currentUserId$: Observable<string>;
  authToken$: Observable<string>;
  isometricScale$: Observable<boolean>;
  enableAutoCount$: Observable<boolean>;
  useTrimbleConversionService$: Observable<boolean>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    const environmentFeatures = environment.features;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

    this.currentUserId$ = this.mepAuthenticateFacade.userId$;

    this.authToken$ = this.mepAuthenticateFacade.token$;

    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));

    this.enableAutoCount$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AutoCount || environmentFeatures.autoCountTool)
    );

    this.useTrimbleConversionService$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_TrimbleConversionService)
    );
  }
}
