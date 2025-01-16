import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  readonly customer$: Observable<Customer>;

  constructor(private readonly customerFacade: CustomerFacade) {
    super();

    this.customer$ = this.customerFacade.customer$;
  }
}
