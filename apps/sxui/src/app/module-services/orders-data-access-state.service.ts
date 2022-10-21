import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/sxui/orders/data-access';

@Injectable({
  providedIn: 'root',
})
export class OrdersDataAccessStateService extends StateService {
  sessionToken$: Observable<SessionToken | null>;

  constructor(
    private sessionToken: MepAuthenticateFacade){
      super();
      this.sessionToken$ = this.sessionToken.sessionToken$;
     }
  }
