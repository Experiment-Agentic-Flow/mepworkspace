import {
  Component,
  DestroyRef,
  HostListener,
  Inject,
  computed,
  inject,
  Input,
  OnInit,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { TranslocoService } from '@jsverse/transloco';
import { custom } from 'devextreme/ui/dialog';
import { map } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';
import { FeatureFlags } from '../../flags';

@Component({
  selector: 'mep-user-settings-menu',
  templateUrl: './user-settings-menu.component.html',
  styleUrls: ['./user-settings-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UserSettingsMenuComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly userProfileConfigService = inject(UserProfileConfigService);

  readonly isNewUserProfileFFEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_LC_ProfilePanelUpdate);
  readonly isNewUserProfileEnabled = this.userProfileConfigService.isNewUserProfileEnabled;
  readonly useNewUserProfilePanel = computed(() => this.isNewUserProfileFFEnabled() && this.isNewUserProfileEnabled());
  readonly isProfilePanelOpen = signal(false);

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

  @HostListener('document:click')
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
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isGainsightBotPopoverVisible) => (this.isGainsightPopoverVisible = isGainsightBotPopoverVisible));

    this.navigationFacade.isUserSettingsPopoverVisible$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isUserSettingsPopoverVisible) => (this.isUserSettingsPopoverVisible = isUserSettingsPopoverVisible));
    if (this.navSettingsIconsVisible) {
      this.stateService
        .getNavSettingsIcons()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((navSettingsIcons) => {
          this.navSettingsIcons = navSettingsIcons;
        });
    }
  }

  togglePopover() {
    this.navigationFacade.setGainsightPopover(false);
    if (this.useNewUserProfilePanel()) {
      this.toggleProfilePanelVisibility();
    } else {
      this.navigationFacade.toggleUserSettingsPopover();
    }
  }

  toggleProfilePanelVisibility() {
    if (this.isProfilePanelOpen()) {
      this.closeProfilePanel();
    } else {
      this.isProfilePanelOpen.set(true);
    }
  }

  closeProfilePanel() {
    this.isProfilePanelOpen.set(false);
  }

  onClickTrimbleAssistant() {
    this.isTrimbleAssistantPopUpVisible = !this.isTrimbleAssistantPopUpVisible;
    if (this.isProfilePanelOpen()) {
      this.closeProfilePanel();
    }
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

    if (this.isProfilePanelOpen()) {
      this.closeProfilePanel();
    }
  }

  iconClick(iconName: string) {
    this.stateService.iconClick(iconName);
  }

  closeTrimbleAssistantPopUp() {
    this.isTrimbleAssistantPopUpVisible = false;
  }
}
