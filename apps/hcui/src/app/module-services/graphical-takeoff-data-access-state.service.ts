import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable } from 'rxjs';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';

@Injectable({
  providedIn: 'root'
})
export class GraphicalTakeoffDataAccessStateService {

  userId$: Observable<string>;
  userName$: Observable<string>;

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade, private notifyDetachedWindowService: NotifyDetachedWindowService) {
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
  }

  notifyDetachedWindows(){
  return this.notifyDetachedWindowService.notifyDetachedWindows();
  }
}
