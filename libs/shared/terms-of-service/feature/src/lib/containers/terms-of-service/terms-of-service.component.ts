import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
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
  showTermsView$ = this.termsFacade.featureTerms$;
  isTermsLoaded$ = this.termsFacade.isTermsLoaded$;
  showTermsView = false;
  termsOfService: Terms = null;

  alive = true;

  constructor(
    private cookieService: CookieService,
    private router: Router,
    private termsFacade: TermsOfServiceFacade
  ) {}

  ngOnInit() {
    this.showTermsView$.pipe(take(1)).subscribe(result => (this.showTermsView = result));
    this.termsFacade.termsOfService$
      .pipe(
        filter(terms => terms != null),
        takeWhile(() => this.alive)
      )
      .subscribe(result => (this.termsOfService = result));

    this.termsFacade.isTermsAccepted$
      .pipe(
        filter(isTermsAccepted => isTermsAccepted),
        takeWhile(() => this.alive)
      )
      .subscribe(() => this.router.navigate(['estimates']));
  }

  accept() {
    if (this.showTermsView) {
      const acceptedTerms = <AcceptedTerms>{
        dateAccepted: new Date(),
        termsId: this.termsOfService.id,
        language: this.termsOfService.language,
        majorVersion: this.termsOfService.majorVersion,
        productSku: this.termsOfService.productSku
      };
      this.termsFacade.acceptTermsOfService(acceptedTerms);
    } else {
      this.cookieService.set('MEPEula', 'yes', 1000);
      this.router.navigate(['estimates']);
    }
  }

  decline() {
    this.termsFacade.logout();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
