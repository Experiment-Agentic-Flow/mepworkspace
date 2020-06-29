import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

type CreateNewContact = 'person' | 'company';
interface ContactsDropdownItem {
       id: CreateNewContact,
       name: string
}

@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {

  constructor(private translocoService: TranslocoService) { }
  
  actions: ContactsDropdownItem[] = [
    { id: 'person' , name: this.translocoService.translate('contractManagement.contacts.person')}, 
    { id: 'company', name: this.translocoService.translate('contractManagement.contacts.company') },
  ];

  
  ngOnInit() {
  }

  createNew(e) {
    const action: CreateNewContact = e.itemData.id;
    switch (action) {
      case 'person': {
        alert('NewPerson')
        break;
      }
      case 'company': {
        alert('NewCompany')
        break;
      }
    }
  }

}






