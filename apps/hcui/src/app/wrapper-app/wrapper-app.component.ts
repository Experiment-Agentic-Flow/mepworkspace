import { Component, OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { filter, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-wrapper-app',
  templateUrl: './wrapper-app.component.html',
  styleUrls: ['./wrapper-app.component.scss'],
})
export class WrapperAppComponent implements OnDestroy {
  isNewLayout: boolean;
  isAlive = true;
  isGainsightIconHidden = true;
  isSettingsCogHidden = true;
  isMenuIconAndEstimateNameHidden = true;
  
  constructor(private licenseFacade: LicenseFacade, private router: Router) {
    this.licenseFacade.featureNewApplicationNavigation$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((newApplicationNavigation) => {
        this.isNewLayout = newApplicationNavigation;
        document.body.style.height = this.isNewLayout
          ? (document.body.style.height = '100%')
          : (document.body.style.height = 'calc(100% - 164px)');
      });
    
      this.router.events
      .pipe(
        takeWhile(() => this.isAlive),
        filter((event) => event instanceof NavigationEnd)
      )
      .subscribe((navEvent: NavigationEnd) => {
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.isMenuIconAndEstimateNameHidden = true;
          this.isGainsightIconHidden = true;
          this.isSettingsCogHidden = true;
        } else {
          if (navEvent.url === '/eula/download' || navEvent.url === '/companysettings') {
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
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
