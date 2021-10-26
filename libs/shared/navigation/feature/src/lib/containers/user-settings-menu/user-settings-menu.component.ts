import { Component, HostListener, Inject, Input } from '@angular/core';
import { Router } from '@angular/router';

import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';

import { AptrinsicService } from '@hcworkspace/gainsight';

import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-user-settings-menu',
  templateUrl: './user-settings-menu.component.html',
  styleUrls: ['./user-settings-menu.component.scss'],
})
export class UserSettingsMenuComponent {
  //TODO: HON-11746: These inputs should come from state
  @Input() isGainsightIconHidden: boolean;
  @Input() isUserSettingsHidden: boolean;

  isAuthenticated$ = this.stateService.isAuthenticated$;
  userName$ = this.stateService.userName$;
  companyName$ = this.stateService.companyName$;
  showMcaa$ = this.stateService.showMcaa$;
  mcaaDetails$ = this.stateService.mcaaDetails$;
  showMyTrimbleAccountMenuLink$ = this.stateService.showMyTrimbleAccountMenuLink$;
  myTrimbleAccountURI$ = this.stateService.myTrimbleAccountURI$;
  isSettingsEnabled$ = this.stateService.isSettingsEnabled$;
  isTrimbleAdmin$ = this.stateService.isTrimbleAdmin$;

  isGainsightBotStarted = false;
  isGainsightBotShown = false;
  userSettingsPopupVisible = false;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;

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

  @HostListener('window:blur', ['$event'])
  clickoutInIframe() {
    if (!this.clickedInside) {
      this.closeAllPopups();
    }
    this.clickedInside = false;
  }

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    private router: Router,
    private translocoService: TranslocoService,
    private aptrinsicService: AptrinsicService
  ) {}

  //TODO: HON-11746: MCAA should be its own sub component once userSettingsPopupVisible is moved to state
  addMcaaToken() {
    const relativePath = 'mcaaauthentication';
    const windowObject = this.getWindow();
    if (windowObject.location.href.includes(relativePath)) {
      this.router
        .navigateByUrl('/mcaareload', { skipLocationChange: true })
        .then(() => this.router.navigate([relativePath]));
    } else {
      this.router.navigate(['/' + relativePath]);
    }

    this.userSettingsPopupVisible = false;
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

  togglePopover() {
    const temp = this.userSettingsPopupVisible;
    this.closeAllPopups();
    this.userSettingsPopupVisible = !temp;
  }

  //TODO: HON-11746: All Gainsight functions and template should be in in another component once we have navigation state management
  toggleGainsightBot() {
    if (!this.isGainsightBotStarted) {
      this.startGainsightBot();
    } else if (!this.isGainsightBotShown) {
      this.getGainsightBot();
    } else {
      // must be started and shown, so only remaining intention is to hide
      this.hideGainsightBot();
    }
  }

  startGainsightBot() {
    this.closeAllPopups();

    this.aptrinsicService.aptrinsicBot('start', {
      id: this.aptrinsicService.ID_KnowledgeBot,
      fetchDefault: true,
      onDone: this.startGainsightBotDone(),
      onError: console.error,
    });
  }

  getGainsightBot() {
    this.closeAllPopups();

    this.aptrinsicService.aptrinsicBot('get', {
      fetchDefault: true,
      id: this.aptrinsicService.ID_KnowledgeBot,
      onDone: this.getGainsightBotDone(),
      onError: console.error,
    });
  }

  hideGainsightBot() {
    this.aptrinsicService.aptrinsicBot('hide');
    this.isGainsightBotShown = false;
  }

  startGainsightBotDone() {
    this.isGainsightBotStarted = true;
    this.isGainsightBotShown = true;
  }

  getGainsightBotDone() {
    this.isGainsightBotShown = true;
    this.aptrinsicService.aptrinsicBot('show');
  }

  closeAllPopups() {
    this.closePopover();
    this.hideGainsightBot();
  }

  closePopover() {
    this.userSettingsPopupVisible = false;
  }

  // needed for code coverage, while definitely not the cleanest way to do it, it gets the job done with minimal overhead
  // this is a matter of taste, some would argue that no one should use the browser objects directly but instead
  // provide them via an InjectionToken to also facilitate mocking them, but this would be overkill at this point for us
  private getWindow() {
    return window;
  }
}
