import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { DxPopupComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss']
})
export class TermsOfServiceComponent implements OnInit {
  termsOfServiceAccepted = 'no';
  displayTermsOfService = false;
  pdfUrl =
    'https://do-ro-us1.dev.dataocean.trimblecloud.com/e/b9c61642-c5b0-4058-a8bc-eb25e1872f35.1?response-content-disposition=attachment%3B+filename%3D%22your_filename1.pdf%22%3B+filename%2A%3Dutf-8%27%27your_filename1.pdf&response-content-type=application%2Fpdf';
  isTosViewAvailable$: Observable<boolean>;

  @ViewChild(DxPopupComponent, { static: false }) popup: DxPopupComponent;

  constructor(
    private cookieService: CookieService,
    private authFacade: AuthFacade,
    private router: Router,
    private licenseFacade: LicenseFacade) {
      this.isTosViewAvailable$ = this.licenseFacade.featureTerms$;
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
