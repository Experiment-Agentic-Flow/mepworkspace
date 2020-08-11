import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contact } from './models/contact';


@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  constructor(private httpClient: HttpClient) { }

  getContacts(): Observable<Contact[]> {
    return this.httpClient.get<Contact[]>('https://dev-services.trimbleplatform.ninja/contacts/contacts');
    //TODO: Make the uri configurable
    //TODO: Error handling (check how it is done on other services)
  }

  createContact(contact: Contact): Observable<Contact> {
    return this.httpClient.post<Contact>('http://localhost:49791/contacts/create', contact);
  }
}
