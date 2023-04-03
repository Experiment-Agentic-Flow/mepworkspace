import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  currentUserId$ = this.mepAuthenticateFacade.userId$;
  sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
  isNoDrawingRequired$ = of(true);
  validAuthentication$ = this.mepAuthenticateFacade.validAuthentication$;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsService: AnnotationsService,
  ) {
    super();
    // Using location href because data access state service will be invoked before the router renders
    let estimateId = location.href.split('=')[1];
    this.selectedEstimateId$ = estimateId ? of(estimateId) : this.estimatesFacade.selectedEstimateId$;
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return this.annotationsService.loadAnnotationsForDrawing(drawingId);
  }
}
