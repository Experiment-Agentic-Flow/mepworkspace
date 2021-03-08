import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Contact, ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Router } from '@angular/router';
import 'rxjs/add/observable/of';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit {
  contacts$: Observable<Contact[]>;
  isSaveContactSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;

  isContactsPanelOpen: boolean;

  constructor(private contactsFacade: ContactsFacade, private router: Router) {}

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
    this.isSaveContactSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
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
    this.contactsFacade.openPanel();
  }

  closeContactsPanel() {
    this.contactsFacade.closePanel();
  }

  onSaveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
  }
}
