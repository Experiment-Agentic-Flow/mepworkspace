import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { DxPopupComponent } from 'devextreme-angular';
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss']
})
export class TermsOfServiceComponent implements OnInit {
  termsOfServiceAccepted = 'no';
  displayTermsOfService = false;
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  showTermsView$ = this.stateService.featureTerms$;
  isTermsLoaded$ = this.termsFacade.isTermsLoaded$;

  @ViewChild(DxPopupComponent, { static: false }) popup: DxPopupComponent;

  constructor(
    private cookieService: CookieService,
    private router: Router,
    private stateService: StateService,
    private termsFacade: TermsOfServiceFacade
  ) {}

  ngOnInit() {
    this.displayTermsOfService = false;
    this.termsOfServiceAccepted = this.cookieService.get('MEPEula');
    this.displayTermsOfService = this.termsOfServiceAccepted === 'yes' ? false : true;

    const sku = 'test-sku';
    this.termsFacade.getTermsOfService(sku);
  }

  accept() {
    this.cookieService.set('MEPEula', 'yes', 1000);
    this.termsOfServiceAccepted = 'yes';
    this.displayTermsOfService = false;
    this.router.navigate(['']);
  }

  decline() {
    this.stateService.logout();
  }
}
