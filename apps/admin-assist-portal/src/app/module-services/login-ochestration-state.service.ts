import { Injectable } from '@angular/core';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService {
  customer$: Observable<Customer>;

  constructor(private customerFacade: CustomerFacade) {
    this.customer$ = this.customerFacade.customer$;
  }
}