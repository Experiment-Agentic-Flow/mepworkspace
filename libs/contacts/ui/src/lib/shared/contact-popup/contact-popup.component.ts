import { Component, OnInit} from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-contact-popup',
  templateUrl: './contact-popup.component.html',
  styleUrls: ['./contact-popup.component.scss']
})
export class ContactPopupComponent implements OnInit {
  constructor(private router: Router) {
   
   }

  ngOnInit() {

  }

  onTheFlyContactCreated(event){

  }

  onTheFlyContactCancelled(event){

  }

  onCancel() {
    this.router.navigate([{ outlets: { popup: null } }]);
  }
}
