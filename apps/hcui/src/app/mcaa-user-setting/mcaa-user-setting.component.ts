import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-mcaa-user-setting',
  templateUrl: './mcaa-user-setting.component.html',
  styleUrls: ['./mcaa-user-setting.component.scss'],
})
export class McaaUserSettingComponent {
  mcaaDetails$ = this.mcaaFacade.mcaaAuthDetails$;
  showMcaa$ = combineLatest([this.licenseFacade.featureMCAALabor$, this.appSettingsFacade.companySettings$]).pipe(
    map(([featureMCAALabor, companySettings]) => {
      return featureMCAALabor && companySettings.industry === DiscriminatorIndustry.Mechanical;
    })
  );

  constructor(
    private router: Router,
    private navigationFacade: NavigationFacade,
    private mcaaFacade: McaaFacade,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade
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
}
