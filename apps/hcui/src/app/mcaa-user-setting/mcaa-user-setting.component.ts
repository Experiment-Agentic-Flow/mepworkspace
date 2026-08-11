import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-mcaa-user-setting',
  templateUrl: './mcaa-user-setting.component.html',
  styleUrls: ['./mcaa-user-setting.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class McaaUserSettingComponent implements OnDestroy {
  mcaaDetails$ = this.mcaaFacade.mcaaAuthDetails$;
  unsubscribe = new Subject<void>();

  readonly region = this.applicationSettingsApi.region;
  readonly Discriminator = Discriminator;

  constructor(
    private router: Router,
    private navigationFacade: NavigationFacade,
    private mcaaFacade: McaaFacade,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {}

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
