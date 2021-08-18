import { Component, HostListener, Input } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoService } from '@ngneat/transloco';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { environment } from '../../environments/environment';
import { map, takeWhile } from 'rxjs/operators';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss'],
})
export class SettingsMenuComponent {
  @Input() isGainsightIconHidden: boolean;
  @Input() isSettingsCogHidden: boolean;
  @Input() isUserSettingsHidden: boolean;
  isGainsightBotStarted = false;
  isGainsightBotShown = false;
  settingsPopupVisible = false;
  userSettingsPopupVisible = false;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  isAuthenticated$ = this.mepAuthenticateFacade.isAuthenticated$;
  userName$ = this.mepAuthenticateFacade.userName$;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;
  featureToggleData$ = this.licenseFacade.featureFlagData$;
  industry: DiscriminatorIndustry;

  mcaaToken$: BehaviorSubject<string>;
  mcaaLinkDate$: BehaviorSubject<Date>;
  mcaaExpired$: BehaviorSubject<boolean>;
  mcaaAuthDetailsSub: Subscription;
  isTrimbleAdmin$ = this.mepAuthenticateFacade.isTrimbleAdmin$;
  ampURI = environment.ampURI;
  private isAlive = true;
  lmpURI = environment.lmpURI;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isSettingsEnabled$: Observable<boolean>;
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mcaaFacade: McaaFacade,
    private customerService: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private router: Router,
    private translocoService: TranslocoService,
    private aptrinsicService: AptrinsicService,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {
    this.mcaaToken$ = new BehaviorSubject(undefined);
    this.mcaaLinkDate$ = new BehaviorSubject(undefined);
    this.mcaaExpired$ = new BehaviorSubject(false);
    this.mcaaFacade.mcaaAuthDetails$.pipe(takeWhile(() => this.isAlive)).subscribe((mcaaDetails) => {
      this.mcaaToken$.next(mcaaDetails.mcaaToken);
      this.mcaaLinkDate$.next(mcaaDetails.mcaaLinkDate);
      this.mcaaExpired$.next(mcaaDetails.mcaaTokenExpired);
    });

    this.appSettingsFacade.companySettings$.pipe().subscribe((companySettings) => {
      this.industry = companySettings.industry;
    });

    this.isNewApplicationNavigationEnabled$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.isSettingsEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Settings || environment.features.settings));
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  addMcaaToken() {
    const relativePath = 'mcaaauthentication';
    if (window.location.href.includes(relativePath)) {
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
          onClick: (e) => {
            return false;
          },
        },
        {
          text: signOutText,
          elementAttr: { class: 'modal-blue-button' },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    confirmLogOut.then((dialogResult) => {
      if (dialogResult) {
        this.mepAuthenticateFacade.logout();
      }
    });
  }

  clickItemManagerLink(e: Event) {
    this.closeSettingsPopover();

    // Avoid the clickInside/clickOut HostListeners
    e.stopImmediatePropagation();

    // Timeout allows the dropdown to actually close (render on screen)
    setTimeout(() => {
      if (this.router.url.toLowerCase().includes('mycontent')) {
        // If user within "/mycontent", refresh page https://jira.trimble.tools/browse/HON-3417
        window.location.reload();
      } else {
        this.router.navigateByUrl('/mycontent');
      }
    });
  }

  openPopover() {
    const temp = this.userSettingsPopupVisible;
    this.closeAllPopups();
    this.userSettingsPopupVisible = !temp;
  }

  closePopover() {
    this.userSettingsPopupVisible = false;
  }

  openSettingsPopover() {
    const temp = this.settingsPopupVisible;
    this.closeAllPopups();
    this.settingsPopupVisible = !temp;
  }

  closeSettingsPopover() {
    this.settingsPopupVisible = false;
  }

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
      onDone: this.startGainsightBotDone(), // will be called after bot is shown
      onError: console.error, // will be called on any error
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

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (!this.clickedInside) {
      this.closeAllPopups();
    }
    this.clickedInside = false;
  }

  closeAllPopups() {
    this.closePopover();
    this.closeSettingsPopover();
    this.hideGainsightBot();
  }

  clickLink(e: Event, route: string) {
    this.closeSettingsPopover();

    // Avoid the clickInside/clickOut HostListeners
    e.stopImmediatePropagation();

    // Timeout allows the dropdown to actually close (render on screen)
    setTimeout(() => {
      if (!this.router.url.toLowerCase().includes(route) || this.router.url.toLowerCase().includes(`${route}/`)) {
        this.router.navigateByUrl(`/${route}`);
        this.closePopover();
      } else {
        window.location.reload();
      }
    });
  }
}
