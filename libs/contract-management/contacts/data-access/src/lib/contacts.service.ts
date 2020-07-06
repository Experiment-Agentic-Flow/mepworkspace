import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Contact } from './models/contact';


@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  constructor(private httpClient: HttpClient) { }

  data = [
    {"id":"2002","firstName":"Big","lastName":"Momma","email":"big_momma@trimble.com","company":"YoMomma"},
    {"id":"2003","firstName":null,"lastName":"MarelyImports","email":"marely-support@marely.it","company":null},
    {"id":"2004","firstName":null,"lastName":"ErrataImpex","email":"errataImpex@ei.ro","company":null},
    {"id":"2005","firstName":"Danut","lastName":"Iarca","email":"iarca.danut@gmail.com","company":"trimble"}
  ]
  

  getContacts(): Observable<Contact[]> {
   return of(this.data)
   // return this.httpClient.get<Contact[]>(`./data.json`);
    //TODO: Make the uri configurable
    //TODO: Error handling (check how it is done on other services)
  }
}
