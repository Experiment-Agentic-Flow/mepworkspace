import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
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
  featureDrawingVersioningEnabled$ = of(false);
  enableAutomateTakeoff$ = of(false);

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.selectedEstimateId$ = of('');
  }

  loadAnnotationsForDrawing(drawingId: string): Observable<Object> {
    return;
  }
}
