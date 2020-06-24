import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContactDetails } from './models/contact-details';


@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  constructor(private httpClient: HttpClient) { }

  getContactsOverviews(): Observable<ContactDetails[]> {
    return this.httpClient.get<ContactDetails[]>('./data.json');
    //TODO: Make the uri configurable
    //TODO: Error handling (check how it is done on other services)
  }
}
