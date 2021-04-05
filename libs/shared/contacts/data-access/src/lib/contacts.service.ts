import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contact } from '@hcworkspace/data-models/contract-management-models';
import { ContactsConfig } from './config/contactsConfig';


@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  headers = { headers: { 'No-Toast-On-Error' : 'true' }} ;

  constructor(@Inject(ContactsConfig) private env: ContactsConfig, private httpClient: HttpClient) { }

  getContacts(): Observable<Contact[]> {
    return this.httpClient.get<Contact[]>(this.env.contactsURI, this.headers);
  }

  saveContact(contact: Contact): Observable<Contact> {
    return this.httpClient.put<Contact>(this.env.contactsURI, contact, this.headers);
  }

  deleteContact(contactId: string) {
    return this.httpClient.delete(`${this.env.contactsURI}/${contactId}`, this.headers);
  }

}
