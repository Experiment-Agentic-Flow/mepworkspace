import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-mcaa-user-setting',
  templateUrl: './mcaa-user-setting.component.html',
  styleUrls: ['./mcaa-user-setting.component.scss'],
})
export class McaaUserSettingComponent implements OnDestroy {
  mcaaDetails$ = this.mcaaFacade.mcaaAuthDetails$;
  showMcaa$: Observable<boolean>;
  unsubscribe = new Subject<void>();

  constructor(
    private router: Router,
    private navigationFacade: NavigationFacade,
    private mcaaFacade: McaaFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.showMcaa$ = combineLatest([
      this.featureFlagsApi.featureMCAALabor$,
    ]).pipe(
      takeUntil(this.unsubscribe),
      map(([featureMCAALabor]) => featureMCAALabor)
    );
  }

  addMcaaToken() {
    const relativePath = 'mcaaauthentication';
    const windowObject = this.getWindow();
    if (windowObject.location.href.includes(relativePath)) {
      this.router
        .navigateByUrl('mcaareload', { skipLocationChange: true })
        .then(() => this.router.navigate([relativePath]));
    } else {
      this.router.navigate(['/' + relativePath]);
    }

    this.navigationFacade.setUserSettingsPopover(false);
  }

  // needed for code coverage, while definitely not the cleanest way to do it, it gets the job done with minimal overhead
  // it is overkill to provide this as an InjectionToken at this point
  private getWindow() {
    return window;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
