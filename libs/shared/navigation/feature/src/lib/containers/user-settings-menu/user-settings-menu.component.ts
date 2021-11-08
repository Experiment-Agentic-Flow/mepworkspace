import { Component, HostListener, Inject } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { map } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-user-settings-menu',
  templateUrl: './user-settings-menu.component.html',
  styleUrls: ['./user-settings-menu.component.scss'],
})
export class UserSettingsMenuComponent {
  isGainsightHidden$ = this.navigationFacade.topbarElements$.pipe(map((elements) => elements?.isGainsightHidden));
  isUserSettingsHidden$ = this.navigationFacade.topbarElements$.pipe(map((elements) => elements?.isUserSettingsHidden));
  isUserSettingsPopoverVisible$ = this.navigationFacade.isUserSettingsPopoverVisible$;
  userSettings$ = this.navigationFacade.userSettings$;
  isAuthenticated$ = this.stateService.isAuthenticated$;
  userName$ = this.stateService.userName$;
  companyName$ = this.stateService.companyName$;
  showMcaa$ = this.stateService.showMcaa$;
  showMyTrimbleAccountMenuLink$ = this.stateService.showMyTrimbleAccountMenuLink$;
  myTrimbleAccountURI$ = this.stateService.myTrimbleAccountURI$;

  clickedInside = false;

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout() {
    if (!this.clickedInside) {
      this.closeAllPopups();
    }
    this.clickedInside = false;
  }

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    private translocoService: TranslocoService,
    private navigationFacade: NavigationFacade
  ) {}

  togglePopover() {
    this.navigationFacade.setGainsightPopover(false);
    this.navigationFacade.toggleUserSettingsPopover();
  }

  logout() {
    const signOutText = this.translocoService.translate('settingsMenu.signOut');
    const confirmLogOut = custom({
      title: signOutText,
      message: this.translocoService.translate('settingsMenu.signOutConfirm'),
      buttons: [
        {
          text: this.translocoService.translate('settingsMenu.signOutCancel'),
          onClick: () => {
            return false;
          },
        },
        {
          text: signOutText,
          elementAttr: { class: 'modal-blue-button' },
          onClick: () => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    confirmLogOut.then((dialogResult) => {
      if (dialogResult) {
        this.stateService.logout();
      }
    });
  }

  closeAllPopups() {
    this.navigationFacade.setUserSettingsPopover(false);
    this.navigationFacade.setGainsightPopover(false);
  }
}
