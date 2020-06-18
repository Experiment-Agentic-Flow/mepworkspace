import { Component, OnInit } from '@angular/core';
import { ContactsDropdownItem, CreateNewContact } from '../contacts-dropdown-item';

@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {

  constructor() { }

  actions: ContactsDropdownItem[] = [
    { id: CreateNewContact.NewPerson , name: "New Person" },
    { id: CreateNewContact.NewCompany, name: "New Company" },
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




