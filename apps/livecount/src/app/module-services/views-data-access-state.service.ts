import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ViewsDataAccessStateService {

  userId$: Observable<string>;
  userName$: Observable<string>;
  customerId$: Observable<string>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade
  ) {
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.customerId$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountId ));
  }
}