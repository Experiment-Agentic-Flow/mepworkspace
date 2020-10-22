import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-contact-popup',
  templateUrl: './contact-popup.component.html',
  styleUrls: ['./contact-popup.component.scss']
})
export class ContactPopupComponent implements OnInit {
  isContactPopupVisible = true;
  constructor() {
    console.log("reached popup");
   }

  ngOnInit() {
    console.log('init')
  }

  onTheFlyContactCreated(event){

  }

  onTheFlyContactCancelled(event){

  }

  onCancel() {
    this.isContactPopupVisible = false;
  }
}
