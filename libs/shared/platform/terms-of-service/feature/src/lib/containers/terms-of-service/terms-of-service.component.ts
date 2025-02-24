import { Component, OnInit, OnDestroy } from '@angular/core';
import { AcceptedTerms, Terms, TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss'],
  standalone: false
})
export class TermsOfServiceComponent implements OnInit, OnDestroy {
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  isTermsLoaded$ = this.termsFacade.isTermsLoaded$;
  termsOfService: Terms = null;
  private unsubscribe = new Subject<void>();
  showBusy = false;
  sku: string;

  constructor(private termsFacade: TermsOfServiceFacade) {}

  ngOnInit() {
    combineLatest([this.termsFacade.termsOfService$, this.termsFacade.sku$])
      .pipe(
        filter(([terms]) => terms != null),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([terms, sku]) => {
        this.termsOfService = terms;
        this.sku = sku;
      });
  }

  accept() {
    this.showBusy = true;
    const acceptedTerms = <AcceptedTerms>{
      dateAccepted: new Date(),
      termsId: this.termsOfService.id,
      language: this.termsOfService.language,
      majorVersion: this.termsOfService.majorVersion,
      productSku: this.sku,
    };
    this.termsFacade.acceptTermsOfService(acceptedTerms);
  }

  decline() {
    this.termsFacade.logout();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
