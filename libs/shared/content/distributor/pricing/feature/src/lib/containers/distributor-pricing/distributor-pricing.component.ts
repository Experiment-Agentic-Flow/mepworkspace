import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-distributor-pricing',
  templateUrl: './distributor-pricing.component.html',
  styleUrls: ['./distributor-pricing.component.scss'],
})
export class DistributorPricingComponent implements OnInit {
  private urlChange = new BehaviorSubject<string>('');
  private unsubscribe = new Subject();
  private startingBreadcrumb: Breadcrumb[] = [];

  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(private router: Router, private translocoService: TranslocoService, private stateService: StateService) {
    stateService.startingBreadcrumb$
      .pipe(take(1))
      .subscribe((startingBreadcrumb) => (this.startingBreadcrumb = startingBreadcrumb));

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this.unsubscribe)
      )
      .subscribe((navEnd: NavigationEnd) => {
        this.urlChange.next(navEnd.url);
      });      
  }

  ngOnInit() {
    this.urlChange.next(this.router.url);
  }

  private setupBreadCrumb(url: string): Breadcrumb[] {
    console.log('url is: ' + url);

    switch (url) {
      case '/summary/pricing':
        return [
          ...this.startingBreadcrumb,
          {
            name: this.translocoService.translateObject('distributorPricing.priceSettingsPage.priceSettings'),
            path: this.stateService.pricingRoute,
          },
        ];
      case '/summary/pricing/price-results':
        return [
          ...this.startingBreadcrumb,
          {
            name: this.translocoService.translateObject('distributorPricing.priceSettingsPage.priceSetting'),
            path: this.stateService.pricingRoute,
          },
          {
            name: this.translocoService.translateObject('distributorPricing.priceSettingsPage.pricingResults'),
            path: this.stateService.priceResultsRoute,
          },
        ];
    }
    return [];
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
