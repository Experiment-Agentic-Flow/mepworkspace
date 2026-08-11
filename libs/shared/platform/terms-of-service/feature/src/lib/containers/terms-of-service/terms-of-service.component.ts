import { Component, inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AcceptedTerms, Terms, TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { combineLatest, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-terms-of-service',
  templateUrl: './terms-of-service.component.html',
  styleUrls: ['./terms-of-service.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TermsOfServiceComponent implements OnInit, OnDestroy {
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  isTermsLoaded$ = this.termsFacade.isTermsLoaded$;
  termsOfService: Terms = null;
  private unsubscribe = new Subject<void>();
  showBusy = false;
  sku: string;

  private customerApi = inject(CustomerApi);
  private authenticateApi = inject(AuthenticateApi);

  constructor(private termsFacade: TermsOfServiceFacade) {}

  ngOnInit() {
    combineLatest([this.termsFacade.termsOfService$, this.customerApi.sku$])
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
    this.authenticateApi.logout();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
