import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AcceptedTerms, Terms, TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';
import { filter, take, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss']
})
export class TermsOfServiceComponent implements OnInit, OnDestroy {
  termsOfServiceAccepted = 'no';
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  isTermsLoaded$ = this.termsFacade.isTermsLoaded$;
  termsOfService: Terms = null;
  alive = true;
  showBusy = false;

  constructor(
    private router: Router,
    private termsFacade: TermsOfServiceFacade
  ) {}

  ngOnInit() {
    this.termsFacade.termsOfService$
      .pipe(
        filter(terms => terms != null),
        takeWhile(() => this.alive)
      )
      .subscribe(result => (this.termsOfService = result));
  }

  accept() {
    this.showBusy = true;
    const acceptedTerms = <AcceptedTerms>{
      dateAccepted: new Date(),
      termsId: this.termsOfService.id,
      language: this.termsOfService.language,
      majorVersion: this.termsOfService.majorVersion,
      productSku: this.termsOfService.productSku
    };
    this.termsFacade.acceptTermsOfService(acceptedTerms);
  }

  decline() {
    this.termsFacade.logout();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
