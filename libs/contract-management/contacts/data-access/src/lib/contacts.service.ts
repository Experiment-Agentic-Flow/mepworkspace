import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContactOverview } from './models/contact-overview';


@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  constructor(private httpClient: HttpClient) { }

  getContactsOverviews(): Observable<ContactOverview[]> {
    return this.httpClient.get<ContactOverview[]>('./data.json');
    //TODO: Make the uri configurable
    //TODO: Error handling (check how it is done on other services)
  }
}
