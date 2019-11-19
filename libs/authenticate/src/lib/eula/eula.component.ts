import { Component, OnInit, ViewChild, AfterContentInit } from '@angular/core';
import { Router } from '@angular/router';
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

  @ViewChild(DxPopupComponent, { static: false }) popup: DxPopupComponent

  constructor(private cookieService: CookieService, private authFacade: AuthFacade,  private router: Router) {

   }

  ngOnInit() {
    this.displayEula = false;
    this.eulaAccepted = this.cookieService.get('MEPEula');
      this.displayEula = this.eulaAccepted === 'yes' ? false : true;
  }

  ngAfterContentInit() {

  }

  scroll(el: HTMLElement) {
    el.scrollIntoView();
  }

  accept() {
    this.cookieService.set('MEPEula', 'yes', 1000);
    this.eulaAccepted = 'yes';
    this.displayEula = false;
    this.router.navigate(['region']);
  }

  decline() {
    this.authFacade.logout();
  }

}
