import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Contact, ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {
  contacts$: Observable<Contact[]>;
  isContactsPanelOpen: boolean;

  constructor(private contactsFacade: ContactsFacade, private router: Router) {}

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
  }

  calculateName(contact: Contact) {
    return [contact.firstName, contact.lastName].join(' ').trim();
  }

  createNew() {
    this.router.navigate(['contacts/details']);
  }

  editSelectedContact(event) {
    this.router.navigate(['contacts/details'], { queryParams: { id: event.data.id } });
  }

  openContactsPanel() {
    this.isContactsPanelOpen = true;
  }

  closeContactsPanel() {
    this.isContactsPanelOpen = false;
  }

  onSaveContact(contact:Contact){
    this.contactsFacade.saveContact(contact);
  }
}
