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
  private unsubscribe$ = new Subject<void>();
  private rootRoutes: Breadcrumb[] = [];
  isAlternatesEnable = false;
  isAlternatesVisible = false;

  constructor(
    private router: Router,
    private stateService: StateService,
    private distributorPricingFacade: DistributorPricingFacade
  ) {
    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));

    stateService.isAlternatesVisible$.pipe(takeUntil(this.unsubscribe$)).subscribe((isVisible) => {
      this.isAlternatesVisible = isVisible;
      this.distributorPricingFacade.displayAlternatesItems(isVisible);

      if(isVisible) {
        this.isAlternatesEnable = true;
      }
    });
  }

  ngOnInit(): void {
  }

  onDistributorsSelectionChanged = (event) => {
    this.selectedDistributors = event;
  };

  onSwitchValueClick(event) {
    this.isAlternatesEnable = event.value;
    this.distributorPricingFacade.displayAlternatesItems(event.value);
  }

  onGetPrices() {
    this.isBusy = true;
    this.distributorPricingFacade.publishDistributors(this.selectedDistributors, this.isAlternatesEnable);

    this.distributorPricingFacade.isPublishDistributorsSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isBusy = false;
        this.router.navigate([this.stateService.priceResultsRoute]);
      });

    this.distributorPricingFacade.isPublishDistributorsFailure$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isBusy = false;
      });
  }

  onCancelClick() {
    this.router.navigate([this.rootRoutes[0].path]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
