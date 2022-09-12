import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsConfig } from './config/contactsConfig';

@Injectable({
  providedIn: 'root',
})
export class ContactsService {
  constructor(@Inject(ContactsConfig) private env: ContactsConfig, private httpClient: HttpClient) {}

  getContacts(): Observable<Contact[]> {
    return this.httpClient.get<Contact[]>(this.env.contactsURI);
  }

  saveContact(contact: Contact): Observable<Contact> {
    return this.httpClient.put<Contact>(this.env.contactsURI, contact);
  }

  deleteContact(contactId: string) {
    return this.httpClient.delete(`${this.env.contactsURI}/${contactId}`);
  }
}
