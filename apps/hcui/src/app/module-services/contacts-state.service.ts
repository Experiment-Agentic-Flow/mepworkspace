import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { StateService } from '@hcworkspace/contacts/feature'

@Injectable({
  providedIn: 'root'
})
export class ContactsStateService extends StateService {  
  featureContacts$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.featureContacts$ = licenseFacade.featureContacts$;
  }
}
