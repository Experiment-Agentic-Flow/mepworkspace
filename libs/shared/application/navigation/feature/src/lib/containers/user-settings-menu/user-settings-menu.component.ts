import { Component, HostListener, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { TranslocoService } from '@jsverse/transloco';
import { custom } from 'devextreme/ui/dialog';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-user-settings-menu',
  templateUrl: './user-settings-menu.component.html',
  styleUrls: ['./user-settings-menu.component.scss'],
  standalone: false,
})
export class UserSettingsMenuComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  isGainsightHidden$ = this.navigationFacade.topbarElements$.pipe(map((elements) => elements?.isGainsightHidden));
  isUserSettingsHidden$ = this.navigationFacade.topbarElements$.pipe(map((elements) => elements?.isUserSettingsHidden));
  isUserSettingsPopoverVisible$ = this.navigationFacade.isUserSettingsPopoverVisible$;
  userSettings$ = this.navigationFacade.userSettings$;
  isAuthenticated$ = this.stateService.isAuthenticated$;
  canSignOut$ = this.stateService.canSignOut$;
  userName$ = this.stateService.userName$;
  companyName$ = this.stateService.companyName$;
  isTrimbleAssistantIconsVisible = this.navigationFacade.isTrimbleAssistantVisible;
  applicationName = this.navigationFacade.applicationName;

  clickedInside = false;
  isUserSettingsPopoverVisible = false;
  isGainsightPopoverVisible = false;
  @Input() navSettingsIconsVisible = false;
  navSettingsIcons: { path: string; name: string }[];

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

  dialogFns: DialogFnsType = { alert, custom };
  isTrimbleAssistantPopUpVisible = false;

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    private translocoService: TranslocoService,
    private navigationFacade: NavigationFacade
  ) {}

  ngOnInit(): void {
    this.navigationFacade.isGainsightBotPopoverVisible$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isGainsightBotPopoverVisible) => (this.isGainsightPopoverVisible = isGainsightBotPopoverVisible));

    this.navigationFacade.isUserSettingsPopoverVisible$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isUserSettingsPopoverVisible) => (this.isUserSettingsPopoverVisible = isUserSettingsPopoverVisible));
    if (this.navSettingsIconsVisible) {
      this.stateService
        .getNavSettingsIcons()
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((navSettingsIcons) => {
          this.navSettingsIcons = navSettingsIcons;
        });
    }
  }

  togglePopover() {
    this.navigationFacade.setGainsightPopover(false);
    this.navigationFacade.toggleUserSettingsPopover();
  }

  onClickTrimbleAssistant() {
    this.isTrimbleAssistantPopUpVisible = !this.isTrimbleAssistantPopUpVisible;
  }

  logout() {
    const signOutText = this.translocoService.translate('settingsMenu.signOut');
    const confirmLogOut = this.dialogFns
      .custom({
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
      })
      .show();

    const modalElement = document.querySelector('.dx-dialog');

    if (modalElement) {
      modalElement.classList.add('sign-out-modal');
    }

    confirmLogOut.then((dialogResult) => {
      if (dialogResult) {
        this.stateService.logout();
      }
    });
  }

  closeAllPopups() {
    if (this.isUserSettingsPopoverVisible) {
      this.navigationFacade.setUserSettingsPopover(false);
    }

    if (this.isGainsightPopoverVisible) {
      this.navigationFacade.setGainsightPopover(false);
    }
  }

  iconClick(iconName: string) {
    this.stateService.iconClick(iconName);
  }

  closeTrimbleAssistantPopUp() {
    this.isTrimbleAssistantPopUpVisible = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
