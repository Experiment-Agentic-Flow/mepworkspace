import { Component, OnInit, ViewChild } from '@angular/core';
import { Contact } from './contact';


@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {

  contacts: Contact[];
  @ViewChild('gridContainerContacts', { static: true }) contactsDataGrid;
  constructor() { }

  ngOnInit() {
    this.contacts = [
      { name: 'Vlad Popescu', email: 'vlad@trimble.com', company: 'Stabiplan', category: 'Supplier' },
      { name: 'Smith Anna', email: 'anna_smith@trimble.com', company: 'Stabiplan', category: 'Client' },
      { name: 'Alex', email: 'alex@trimble.com', company: 'Stabiplan', category: 'Supplier' },
      { name: 'Stabiplan', email: 'stabiplan@trimble.com', company: '', category: 'Subcontractor' },
    ]
  }


  onSearchChanged(e) {
    this.contactsDataGrid.instance.searchByText(e.value);
  }


  getIcon(category: string) {
    switch (category) {
      case 'Client':
      case 'Supplier':
        return "fa fa-user";
      case 'Subcontractor':
        return "fa fa-building";
    }
  }
}
