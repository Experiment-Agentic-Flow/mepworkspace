import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Contact, ContactsFacade } from '@hcworkspace/contract-management/contacts/data-access';


@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})

export class ContactsComponent implements OnInit {
  contacts$: Observable<Contact[]>;

  constructor(private contactsFacade: ContactsFacade) { }

  ngOnInit() {
    this.contactsFacade.loadContacts();
    this.contacts$ = this.contactsFacade.contacts$;
  }

  calculateName(data) {
    return [data.firstName, data.lastName].join(" ").trim();
  }
}