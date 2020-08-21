import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade } from '@hcworkspace/persist';
import { DxPopupComponent } from 'devextreme-angular';

@Component({
  selector: 'hcworkspace-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss']
})
export class TermsOfServiceComponent implements OnInit {
  termsOfServiceAccepted = 'no';
  displayTermsOfService = false;

  @ViewChild(DxPopupComponent, { static: false }) popup: DxPopupComponent

  constructor(private cookieService: CookieService, private authFacade: AuthFacade, private router: Router) {
  }

  ngOnInit() {
    this.displayTermsOfService = false;
    this.termsOfServiceAccepted = this.cookieService.get('MEPEula');
    this.displayTermsOfService = this.termsOfServiceAccepted === 'yes' ? false : true;
  }

  accept() {
    this.cookieService.set('MEPEula', 'yes', 1000);
    this.termsOfServiceAccepted = 'yes';
    this.displayTermsOfService = false;
    this.router.navigate(['']);
  }

  decline() {
    this.authFacade.logout();
  }
}
