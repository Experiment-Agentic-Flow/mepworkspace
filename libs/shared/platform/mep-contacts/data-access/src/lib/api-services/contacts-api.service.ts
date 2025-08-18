import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';
import { ContactsFacade } from "../+state/contacts.facade";
import { inject, Injectable } from '@angular/core';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

/**
 * `ContactsApiService`
 * Implements the ContactsApi interface that provides access to contacts related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ContactsApi. It is not intended to be used directly.
 * Consumers should instead inject the ContactsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ContactsApiService implements ContactsApi {
  contactsFacade = inject(ContactsFacade);
  
  isBusy$ = this.contactsFacade.isBusy$;
  isPanelOpen$ = this.contactsFacade.isPanelOpen$;
  isPanelOpen = this.contactsFacade.isPanelOpen;

  closePanel() {
    this.contactsFacade.closePanel();
  }

  saveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
  }
}
