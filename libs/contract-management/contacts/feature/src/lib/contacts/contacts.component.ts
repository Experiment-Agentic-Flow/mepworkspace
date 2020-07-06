import { Component, OnInit } from '@angular/core';


@Component({
  selector: 'hcworkspace-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})

export class ContactsComponent implements OnInit {
  contacts: any[];
  constructor() { }
  
  ngOnInit() {
    this.contacts = [
      { name: 'Vlad Popescu', email: 'vlad@trimble.com', company: 'Stabiplan' },
      { name: 'Smith Anna', email: 'anna_smith@trimble.com', company: 'Stabiplan' },
      { name: 'Alex', email: 'alex@trimble.com', company: 'Stabiplan' },
      { name: 'Stabiplan', email: 'stabiplan@trimble.com', company: '' },
    ]
  }
}






