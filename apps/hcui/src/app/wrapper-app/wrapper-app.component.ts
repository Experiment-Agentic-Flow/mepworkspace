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

  constructor(private licenseFacade: LicenseFacade, private router: Router) {
    this.licenseFacade.featureNewApplicationNavigation$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((newApplicationNavigation) => {
        this.isNewLayout = newApplicationNavigation;
        document.body.style.height = this.isNewLayout
          ? (document.body.style.height = '100%')
          : (document.body.style.height = 'calc(100% - 164px)');
      });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
