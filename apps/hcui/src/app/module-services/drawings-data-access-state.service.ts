import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  currentUserId$: Observable<string>;
  authToken$: Observable<string>;
  isometricScale$: Observable<boolean>;
  isNoDrawingRequired$: Observable<boolean>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsService: AnnotationsService
  ) {
    super();

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

    this.currentUserId$ = this.mepAuthenticateFacade.userId$;

    this.authToken$ = this.mepAuthenticateFacade.token$;

    this.isometricScale$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_IsometricScale));

    this.isNoDrawingRequired$ = of(true);
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return this.annotationsService.loadAnnotationsForDrawing(drawingId);
  }
}
