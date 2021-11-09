import { Component, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-mcaa-user-setting',
  templateUrl: './mcaa-user-setting.component.html',
  styleUrls: ['./mcaa-user-setting.component.scss'],
})
export class McaaUserSettingComponent {
  mcaaDetails$ = this.stateService.mcaaDetails$;

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    @Inject(NavigationConfig) private navigationConfig: NavigationConfig,
    private router: Router,
    private navigationFacade: NavigationFacade
  ) {}

  addMcaaToken() {
    const relativePath = this.navigationConfig.mcaaPageRoute;
    const windowObject = this.getWindow();
    if (windowObject.location.href.includes(relativePath)) {
      this.router
        .navigateByUrl(this.navigationConfig.mcaaPageReloadRoute, { skipLocationChange: true })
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
