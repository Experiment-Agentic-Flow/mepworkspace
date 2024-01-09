import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { CONTACTS_CONFIG_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class ContactsService {
  constructor(@Inject(CONTACTS_CONFIG_BASE_URI) private contactsConfig, private httpClient: HttpClient) {}

  getContacts(): Observable<Contact[]> {
    return this.httpClient.get<Contact[]>(this.contactsConfig);
  }

  saveContact(contact: Contact): Observable<Contact> {
    return this.httpClient.put<Contact>(this.contactsConfig, contact);
  }

  deleteContact(contactId: string) {
    return this.httpClient.delete(`${this.contactsConfig}/${contactId}`);
  }
}
