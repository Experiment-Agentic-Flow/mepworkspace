import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-contact-popup',
  templateUrl: './contact-popup.component.html',
  styleUrls: ['./contact-popup.component.scss']
})
export class ContactPopupComponent implements OnInit {  
  constructor() {
    console.log("reached popup");
   }

  ngOnInit() {

  }

  onTheFlyContactCreated(event){
    
  }

  onTheFlyContactCancelled(event){

  }
}
