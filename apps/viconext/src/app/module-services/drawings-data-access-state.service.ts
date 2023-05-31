import { Injectable } from '@angular/core';
// import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Observable, of } from 'rxjs';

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
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsService: AnnotationsService,
  ) {
    super();
    this.selectedEstimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return this.annotationsService.loadAnnotationsForDrawing("5802c243-ecc3-4706-a0a0-74c26289364d");
  }
}
