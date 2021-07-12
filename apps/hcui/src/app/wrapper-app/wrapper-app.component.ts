import { Component, OnDestroy } from '@angular/core';
import { ActivationStart, NavigationEnd, Router } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-wrapper-app',
  templateUrl: './wrapper-app.component.html',
  styleUrls: ['./wrapper-app.component.scss'],
})
export class WrapperAppComponent implements OnDestroy {
  isNewLayout = false;
  isAlive = true;
  displaySidebar = false;
  routesWithoutSidebar = ['/customers', '/eula/download', '/eula'];
  hasMarginTop: boolean;
  routesWithMarginTop = ['/drawings', '/systems'];
  activeMenu: string;
  activeMenuType: string;

  constructor(private licenseFacade: LicenseFacade, private router: Router) {
    this.router.events
      .pipe(
        takeWhile(() => this.isAlive),
        filter((event) => event instanceof ActivationStart)
      )
      .subscribe((event) => {
        if (event instanceof ActivationStart) {
          this.activeMenuType = event.snapshot.data.menuType;
        }
      });

    combineLatest([
      this.licenseFacade.featureNewApplicationNavigation$,
      this.licenseFacade.flagsLoaded$,
      this.router.events,
    ])
      .pipe(
        takeWhile(() => this.isAlive),
        filter(
          ([newApplicationNavigation, flagsLoaded, navEvent]) =>
            flagsLoaded === true && newApplicationNavigation === true
        )
      )
      .subscribe(([newApplicationNavigation, flagsLoaded, navEnd]) => {
        if (navEnd instanceof NavigationEnd) {
          if (navEnd.url !== 'customers') {
            this.isNewLayout = newApplicationNavigation;
            document.body.style.height = document.body.style.height = '100%';
          }
          this.displaySidebar = !this.routesWithoutSidebar.includes(navEnd.url);
          this.hasMarginTop = this.routesWithMarginTop.includes(navEnd.url);
          this.activeMenu = this.router.url.split('/').pop();
        }
      });

    document.body.style.height = (document.body.style.height = 'calc(100% - 164px)');
  }
  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
