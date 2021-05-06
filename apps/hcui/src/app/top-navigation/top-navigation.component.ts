import { Component, HostListener, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { filter, map, takeWhile, withLatestFrom } from 'rxjs/operators';
import { NavigationService } from '../services/navigation.service';
import { ProductSetupService } from '../services/product-setup.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss']
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  isMenuHidden = false;
  isGainsightIconHidden = true;
  isSettingsCogHidden = true;
  showTopNav = false;
  itemManager = false;
  showVerticalMenu = false;
  isLogoHidden = true;
  headerIcon$: Observable<string>;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  clickedInside = false;
  alive = true;

  @Output()
  hamburgerButtonIsClicked: EventEmitter<any> = new EventEmitter();

  constructor(
    private router: Router,
    private customerFacade: CustomerFacade,
    private productSetup: ProductSetupService,
    public navigationService: NavigationService
  ) {
    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter(event => event instanceof NavigationStart),
        map((event: NavigationStart) => event),
        withLatestFrom(customerFacade.sku$)
      )
      .subscribe(([navEvent, sku]) => {
        this.itemManager = navEvent.url.startsWith('/mycontent');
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
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe((navEvent: NavigationEnd) => {
        this.showVerticalMenu = false;
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.isLogoHidden = true;
          this.isGainsightIconHidden = true;
          this.isSettingsCogHidden = true;
        } else {
          this.isLogoHidden = false;
          this.isGainsightIconHidden = false;
          this.isSettingsCogHidden = false;
        }
      });

    this.isMenuHidden = this.hideMenu(this.router.url);
    this.menuItems$ = navigationService.menuItems$;
  }

  ngOnInit(): void {
    this.headerIcon$ = this.customerFacade.sku$.pipe(
      map(sku => {
        const product = this.productSetup.getProduct(sku);
        return this.productSetup.getHeaderIcon(product, this.isMenuHidden);
      })
    );
  }

  @HostListener("document:click", ["$event"])
  click(event) {
    if (!this.clickedInside) {
      this.showVerticalMenu = false;
    }
    this.clickedInside = false;
  }

  toggleSidebar() {
    this.hamburgerButtonIsClicked.emit();
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onCurrentRouteChanged(route) {
    this.isMenuHidden = this.hideMenu(route);
    this.showTopNav = (route === '/drawings' || route === '/picklist' || route === '/summary' ||
      route.startsWith('/closeout') || route.startsWith('/estimate-setup') || route === '/systems' || route === '/scheduleitems');
  }

  hideMenu(route: string) {
    // Show menu only on takeoff and ticksheet pages
    return !(route === '/takeoff' || route === '/ticksheet' || route.startsWith('/estimate-takeoff') || route === '/graphical-takeoff');
  }
}
