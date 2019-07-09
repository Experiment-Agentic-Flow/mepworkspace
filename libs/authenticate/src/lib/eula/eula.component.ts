import { Component, OnInit, ViewChild, AfterContentInit } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade } from '@hcworkspace/persist';
import { DxPopupComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-eula',
  templateUrl: './eula.component.html',
  styleUrls: ['./eula.component.css']
})
export class EulaComponent implements OnInit, AfterContentInit {

  eulaAccepted = 'no';
  displayEula = false;

  @ViewChild(DxPopupComponent) popup: DxPopupComponent

  constructor(private cookieService: CookieService, private authFacade: AuthFacade) {

   }

  ngOnInit() {
    this.displayEula = false;
    this.eulaAccepted = this.cookieService.get('MEPEula');
      this.displayEula = this.eulaAccepted === 'yes' ? false : true;
  }

  ngAfterContentInit() {

  }

  accept() {
    this.cookieService.set('MEPEula', 'yes', 1000);
    this.eulaAccepted = 'yes';
    this.displayEula = false;
  }

  decline() {
    this.authFacade.logout();
  }

}
