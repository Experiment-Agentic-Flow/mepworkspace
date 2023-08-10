import { Component, OnDestroy, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../application-services/state.service';
import { Subject } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-price-settings',
  templateUrl: './price-settings.component.html',
  styleUrls: ['./price-settings.component.scss'],
})
export class PriceSettingsComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  isBusy = false;
  selectedDistributors: Distributor[] = [];
  private unsubscribe = new Subject();
  private rootRoutes: Breadcrumb[] = [];
  private featureDevAlternates = false;

  constructor(
    private router: Router,
    private stateService: StateService,
    private distributorPricingFacade: DistributorPricingFacade
  ) {
    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));
  }

  ngOnInit(): void {
    this.stateService.featureDevAlternates$
      .pipe(take(1))
      .subscribe((featureDevAlternates) => (this.featureDevAlternates = featureDevAlternates));
  }

  onDistributorsSelectionChanged = (event) => {
    this.selectedDistributors = event;
  };

  onGetPrices() {
    this.isBusy = true;

    if (this.featureDevAlternates) {
      this.distributorPricingFacade.publishDistributorsAndAcceptAlternates(this.selectedDistributors);
    } else {
      this.distributorPricingFacade.publishDistributors(this.selectedDistributors);
    }

    this.distributorPricingFacade.isPublishDistributorsSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.isBusy = false;
        this.router.navigate([this.stateService.priceResultsRoute]);
      });

    this.distributorPricingFacade.isPublishDistributorsFailure$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.isBusy = false;
      });
  }

  onCancelClick() {
    this.router.navigate([this.rootRoutes[0].path]);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
