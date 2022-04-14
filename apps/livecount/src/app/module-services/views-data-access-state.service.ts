import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { ViewsStateService } from '@hcworkspace/shared/views/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ViewsDataAccessStateService extends ViewsStateService {

  userId$: Observable<string>;
  userName$: Observable<string>;
  customerId$: Observable<string>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.customerId$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data?.id));
  }
}