import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  currentUserId$: Observable<string>;
  authToken$: Observable<string>;
  isometricScale$: Observable<boolean>;
  useTrimbleConversionService$: Observable<boolean>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

    this.currentUserId$ = this.mepAuthenticateFacade.userId$;

    this.authToken$ = this.mepAuthenticateFacade.token$;

    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));

    this.useTrimbleConversionService$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_TrimbleConversionService)
    );
  }
}
