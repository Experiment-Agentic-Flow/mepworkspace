import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { StateService } from '../../application-services/state.service';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';

@Component({
  selector: 'mep-distributor-pricing',
  templateUrl: './distributor-pricing.component.html',
  styleUrls: ['./distributor-pricing.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorPricingComponent implements OnInit, OnDestroy {
  private urlChange = new BehaviorSubject<string>('');
  private unsubscribe = new Subject<void>();
  private startingBreadcrumb: Breadcrumb[] = [];
  private hasAppliedPrices = false;
  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    protected stateService: StateService,
    private distributorPricingFacade: DistributorPricingFacade
  ) {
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
    this.distributorPricingFacade.pricingRequestId$
      .pipe(
        withLatestFrom(this.stateService.startingBreadcrumb$),
        filter(([pricingRequestId, breadcrumbs]) => !pricingRequestId && breadcrumbs?.length > 0),
        map(([_, breadcrumbs]) => breadcrumbs[0].path),
        take(1),
        takeUntil(this.unsubscribe)
      )
      .subscribe((path) => {
        this.router.navigate([path]);
      });

    this.distributorPricingFacade.isApplyingPrices$.pipe(takeUntil(this.unsubscribe)).subscribe((hasAppliedPrices) => {
      this.hasAppliedPrices = hasAppliedPrices;
    });

    this.urlChange.next(this.router.url);
  }

  private setupBreadCrumb(url: string): Breadcrumb[] {
    switch (url) {
      case this.stateService.pricingRoute:
        return [
          ...this.startingBreadcrumb,
          {
            id: 'pickSuppliers',
            name: this.translocoService.translateObject('distributorPricing.priceSettingsPage.pickDistributors'),
            path: this.stateService.pricingRoute,
          },
        ];
      case this.stateService.priceResultsRoute:
        return [
          ...this.startingBreadcrumb,
          {
            id: 'pickSuppliers',
            name: this.translocoService.translateObject('distributorPricing.priceSettingsPage.pickDistributors'),
            path: this.stateService.pricingRoute,
          },
          {
            id: 'pricingResults',
            name: this.translocoService.translateObject('distributorPricing.priceResultsPage.priceResults'),
            path: this.stateService.priceResultsRoute,
          },
        ];
    }
    return [];
  }

  ngOnDestroy() {
    this.unsubscribe.next();

    if (!this.hasAppliedPrices) {
      this.distributorPricingFacade.pricingRequestCancelled();
    }
  }
}
