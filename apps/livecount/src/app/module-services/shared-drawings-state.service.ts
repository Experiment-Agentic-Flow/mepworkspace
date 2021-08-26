import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean> = of(true);
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  enableNewScales$: Observable<boolean> = of(true);

  userId$: Observable<string>;
  
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade 
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return of(false);
  }
}
