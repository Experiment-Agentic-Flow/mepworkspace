import { Component, OnInit } from '@angular/core';
import { ContactsDropdownItem, CreateNewContact } from '../contacts-dropdown-item';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {

  constructor(private translocoService: TranslocoService) { }

  actions: ContactsDropdownItem[] = [
    { id: CreateNewContact.NewPerson , name: this.translocoService.translate('contractManagement.contacts.person')}, 
    { id: CreateNewContact.NewCompany, name: this.translocoService.translate('contractManagement.contacts.company') },
  ];

  ngOnInit() {
  }

  createNew(e) {
    switch (e.itemData.id) {
      case CreateNewContact.NewPerson: {
        alert('NewPerson');
        break;
      }
      case CreateNewContact.NewCompany: {
        alert('NewCompany');
        break;
      }
    }
  }

}




