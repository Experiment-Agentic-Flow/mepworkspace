import { TermsOfServiceFacade } from './../../../../shared/terms-of-service/data-access/src/lib/+state/terms-of-service.facade';
import { Component, HostListener, Input } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { BehaviorSubject, combineLatest, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { AuthConfig } from '../config/auth.config';
import { TranslocoService } from '@ngneat/transloco';
import { Industry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { HttpClient } from '@angular/common/http';
import { filter, map, take } from 'rxjs/operators';
import { TermsService } from 'libs/shared/terms-of-service/data-access/src/lib/services/terms.service';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent {
  @Input() isGainsightIconHidden: boolean;
  @Input() isSettingsCogHidden: boolean;
  isGainsightBotStarted = false;
  isGainsightBotShown = false;
  settingsPopupVisible = false;
  userSettingsPopupVisible = false;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;
  featureToggleData$ = this.licenseFacade.featureFlagData$;
  industry: Industry;

  mcaaToken$: BehaviorSubject<string>;
  mcaaLinkDate$: BehaviorSubject<Date>;
  mcaaExpired$: BehaviorSubject<boolean>;
  mcaaAuthDetailsSub: Subscription;
  isTrimbleAdmin$ = this.authFacade.isTrimbleAdmin$
  ampURI = this.authConfig.ampURI;
  contractManagementAppURI = this.authConfig.contractManagementAppURI;
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;




  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private router: Router,
    private authConfig: AuthConfig,
    private translocoService: TranslocoService,
    private aptrinsicService: AptrinsicService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private termsFacade: TermsOfServiceFacade,
    private http: HttpClient,
    private termsService: TermsService
  ) {
    this.mcaaToken$ = new BehaviorSubject(undefined);
    this.mcaaLinkDate$ = new BehaviorSubject(undefined);
    this.mcaaExpired$ = new BehaviorSubject(false);
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
    ).subscribe(mcaaDetails => {
      this.mcaaToken$.next(mcaaDetails.mcaaToken);
      this.mcaaLinkDate$.next(mcaaDetails.mcaaLinkDate);
      this.mcaaExpired$.next(mcaaDetails.mcaaTokenExpired);
    });

    appSettingsFacade.companySettings$.pipe().subscribe((companySettings) => {
      this.industry = companySettings.industry;
    });
  }

  ngOnDestroy(): void {
    this.mcaaAuthDetailsSub.unsubscribe();
  }

  click(){
    combineLatest([this.termsFacade.sku$, this.termsFacade.featureTerms$])
    .pipe(
      filter(([sku, showTerms]) => sku != null && showTerms),
      take(1)
    )
    .subscribe(([sku]) => {
      this.termsFacade.getTermsOfService(sku);
    });

    this.pdfUrl$.pipe(
      filter(
        url => url != null && url != ""
        )
        ).subscribe(data => {
          this.termsService.openTerms(data)
          .subscribe(res => {
            const fileURL = URL.createObjectURL(res);
            window.open(fileURL, '_blank');
          });
    })
  }

  // downloadPDF(url): any {
  //   const options = { responseType: 'blob' as 'blob' };

  //   return this.http.get(url, options).pipe(map(
  //     (res) => {
  //       return new Blob([res], { type: 'application/pdf' });
  //     })
  //   );
  // }

  addMcaaToken() {
    const relativePath = 'mcaaauthentication';
    if (window.location.href.includes(relativePath)) {
      this.router.navigateByUrl('/mcaareload', { skipLocationChange: true }).then(() =>
        this.router.navigate([relativePath]));
    }
    else {
      this.router.navigate(['/' + relativePath]);
    }
    this.userSettingsPopupVisible = false;
  }

  logout() {
    const signOutText = this.translocoService.translate('settingsMenu.signOut');
    const confirmLogOut = custom({
      title: signOutText,
      message: this.translocoService.translate('settingsMenu.signOutConfirm'),
      buttons: [{
        text: this.translocoService.translate('settingsMenu.signOutCancel'),
        onClick: (e) => {
          return false;
        }
      }, {
        text: signOutText,
        elementAttr: { class: 'modal-blue-button' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    confirmLogOut.then((dialogResult) => {
      if (dialogResult) {
        this.authFacade.logout();
      }
    });
  }

  clickItemManagerLink(e: Event) {
    this.closeSettingsPopover();

    // Avoid the clickInside/clickOut HostListeners
    e.stopImmediatePropagation();

    // Timeout allows the dropdown to actually close (render on screen)
    setTimeout(() => {
      if (this.router.url.toLowerCase().includes("itemmanager")) {
        // If user within "/itemmanager", refresh page https://jira.trimble.tools/browse/HON-3417
        window.location.reload();
      }
      else {
        this.router.navigateByUrl("/itemmanager");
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
    if(!this.isGainsightBotStarted) {
      this.startGainsightBot();
    }
    else if (!this.isGainsightBotShown) {
      this.getGainsightBot();
    }
    else { // must be started and shown, so only remaining intention is to hide
      this.hideGainsightBot();
    }
  }

  startGainsightBot() {
    this.closeAllPopups();
    this.aptrinsicService.aptrinsicBot('start', {
      id: this.aptrinsicService.ID_KnowledgeBot,
      fetchDefault: true,
      onDone: this.startGainsightBotDone(), // will be called after bot is shown
      onError: console.error // will be called on any error
    });
  }

  getGainsightBot() {
    this.closeAllPopups();
    this.aptrinsicService.aptrinsicBot('get', {
      fetchDefault: true,
      id: this.aptrinsicService.ID_KnowledgeBot,
      onDone: this.getGainsightBotDone(),
      onError: console.error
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

  @HostListener("click")
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener("document:click", ["$event"])
  clickout(event) {
    if (!this.clickedInside) {
      this.closeAllPopups();
    }
    this.clickedInside = false;
  }

  closeAllPopups(){
    this.closePopover();
    this.closeSettingsPopover();
    this.hideGainsightBot();
  }

  clickContactsLink(e: Event) {
    this.closeSettingsPopover();

    // Avoid the clickInside/clickOut HostListeners
    e.stopImmediatePropagation();

    // Timeout allows the dropdown to actually close (render on screen)
    setTimeout(() => {
      if (!this.router.url.toLowerCase().includes("contacts") || this.router.url.toLowerCase().includes("contacts/")) {
        this.router.navigateByUrl("/contacts");
        this.closePopover();
      }
      else {
        window.location.reload();
      }
    });
  }
}
