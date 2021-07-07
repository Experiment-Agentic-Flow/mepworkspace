import { Component, OnDestroy } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-wrapper-app',
  templateUrl: './wrapper-app.component.html',
  styleUrls: ['./wrapper-app.component.scss'],
})
export class WrapperAppComponent implements OnDestroy {
  isNewLayout= false;
  isAlive = true;

  constructor(private licenseFacade: LicenseFacade) {
    combineLatest([this.licenseFacade.featureNewApplicationNavigation$, this.licenseFacade.flagsLoaded$])
      .pipe(
        takeWhile(() => this.isAlive),
        filter(([newApplicationNavigation, flagsLoaded]) => flagsLoaded === true)
      )
      .subscribe(([newApplicationNavigation]) => {
        this.isNewLayout = newApplicationNavigation;
        document.body.style.height = this.isNewLayout
          ? (document.body.style.height = '100%')
          : (document.body.style.height = 'calc(100% - 164px)');
      });

      document.body.style.height = this.isNewLayout
      ? (document.body.style.height = '100%')
      : (document.body.style.height = 'calc(100% - 164px)');

  }
  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
