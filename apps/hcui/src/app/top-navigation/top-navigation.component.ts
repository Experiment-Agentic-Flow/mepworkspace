import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { filter, map, takeWhile, withLatestFrom } from 'rxjs/operators';
import { NavigationService } from '../services/navigation.service';
import { ProductSetupService } from '../services/product-setup.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss'],
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  isGainsightIconHidden = true;
  isSettingsCogHidden = true;
  showTopNav = false;
  isMenuIconAndEstimateNameHidden = true;
  alive = true;
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  selectedEstimate$ : Observable<Estimate>;
  userName$ : Observable<string>;
  headerIcon$: Observable<string>;

  @Output()
  hamburgerButtonIsClicked: EventEmitter<any> = new EventEmitter();

  constructor(
    private router: Router,
    private customerFacade: CustomerFacade,
    private estimatesFacade: EstimatesFacade,
    private productSetup: ProductSetupService,
    public navigationService: NavigationService,
  ) {
    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter((event) => event instanceof NavigationStart),
        map((event: NavigationStart) => event),
        withLatestFrom(customerFacade.sku$)
      )
      .subscribe(([navEvent, sku]) => {
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.productSetup.setGenericPage();
        } else {
          const product = this.productSetup.getProduct(sku);
          this.productSetup.setFavicon(product);
        }
      });

    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter((event) => event instanceof NavigationEnd)
      )
      .subscribe((navEvent: NavigationEnd) => {
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.isMenuIconAndEstimateNameHidden = true;
          this.isGainsightIconHidden = true;
          this.isSettingsCogHidden = true;
        } else {
          if (navEvent.url === '/eula/download') {
            this.isMenuIconAndEstimateNameHidden = true;
            this.isGainsightIconHidden = false;
            this.isSettingsCogHidden = false;
          } else {
            this.isMenuIconAndEstimateNameHidden = false;
            this.isGainsightIconHidden = false;
            this.isSettingsCogHidden = false;
          }
        }
      });
    this.menuItems$ = navigationService.menuItems$;
    this.selectedEstimate$ = estimatesFacade.selectedEstimate$;
  }

  ngOnInit(): void {
    this.headerIcon$ = this.customerFacade.sku$.pipe(
      map(sku => {
        const product = this.productSetup.getProduct(sku);
        return this.productSetup.getHeaderIcon(product, false);
      })
    );
  }

  toggleSidebar() {
    this.hamburgerButtonIsClicked.emit();
  }

  onCurrentRouteChanged(route) {
    this.showTopNav =
      route === '/drawings' ||
      route === '/picklist' ||
      route === '/summary' ||
      route.startsWith('/closeout') ||
      route.startsWith('/estimate-setup') ||
      route === '/systems' ||
      route === '/scheduleitems';
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
