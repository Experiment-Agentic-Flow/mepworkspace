import { Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';
import { SxmobileConfig } from "@hcworkspace/shared/application/navigation/feature";

@Component({
  selector: 'mep-user-settings-menu',
  templateUrl: './user-settings-menu.component.html',
  styleUrls: ['./user-settings-menu.component.scss'],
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
  showMyTrimbleAccountMenuLink$ = this.stateService.showMyTrimbleAccountMenuLink$;
  myTrimbleAccountURI$ = this.stateService.myTrimbleAccountURI$;

  clickedInside = false;
  isUserSettingsPopoverVisible = false;
  isGainsightPopoverVisible = false;
  sxmobile = false;
  sxmobileIcons: { path: string; name: string }[];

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

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    @Inject(SxmobileConfig) private sxmobileConfig: SxmobileConfig,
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
    this.sxmobile = this.sxmobileConfig.sxmobile;
    if (this.sxmobile) {
      this.sxmobileIcons = this.stateService.getNavSettingsIcons();
    }
  }

  togglePopover() {
    this.navigationFacade.setGainsightPopover(false);
    this.navigationFacade.toggleUserSettingsPopover();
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
