import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { StateService } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Observable, of } from 'rxjs';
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
  useTrimbleConversionService$: Observable<boolean>;
  applicationId$: Observable<string>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsService: AnnotationsService
  ) {
    super();

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

    this.currentUserId$ = this.mepAuthenticateFacade.userId$;

    this.authToken$ = this.mepAuthenticateFacade.token$;

    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));

    this.useTrimbleConversionService$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_TrimbleConversionService)
    );

    this.applicationId$ = of(environment.applicationId);
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return this.annotationsService.loadAnnotationsForDrawing(drawingId);
  }
}
