import { Component, OnInit } from '@angular/core';
import { ContactsFacade, Contact } from '@hcworkspace/contacts/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-contact-select-demo',
  templateUrl: './contact-select-demo.component.html',
  styleUrls: ['./contact-select-demo.component.scss']
})
export class ContactSelectDemoComponent implements OnInit {
  contacts$: Observable<Contact[]>;
  selectedContacts:Contact[];
  constructor(private contactsFacade: ContactsFacade) {}

  ngOnInit() {
    this.contacts$ = this.contactsFacade.contacts$;
  }

  onContactsChanged(event){
    this.selectedContacts = event;
  }
}
