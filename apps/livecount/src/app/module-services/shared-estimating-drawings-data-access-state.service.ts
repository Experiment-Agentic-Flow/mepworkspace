import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingDrawingsDataAccessStateService extends StateService {
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  currentUserId$ = this.mepAuthenticateFacade.userId$;
  sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
  isNoDrawingRequired$ = of(false);
  validAuthentication$ = this.mepAuthenticateFacade.validAuthentication$;
  featureDrawingVersioningEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingVersioning));
  enableAutomateTakeoff$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => {
      return data.TruEst_LC_2DCanvas_AutomateTakeoff || environment.features.automateTakeoffTool;
    })
  );

  constructor(
    private annotationsService: AnnotationsService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return this.annotationsService.loadAnnotationsForDrawing(drawingId);
  }
}
