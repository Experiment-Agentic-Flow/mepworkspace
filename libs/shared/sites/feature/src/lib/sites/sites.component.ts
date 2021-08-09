import { TranslocoService } from '@ngneat/transloco';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Observable, Subject } from 'rxjs';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-sites',
  templateUrl: './sites.component.html',
  styleUrls: ['./sites.component.scss'],
})
export class SitesComponent implements OnInit {
  @ViewChild('sitesPanel') sitesPanel;
  alive = true;
  isEdit = false;
  isFormChanged = false;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  selectedSite: Site;
  sites$: Observable<Site[]>;

  constructor(
    private sitesFacade: SitesFacade,
    private router: Router,
    private transloco: TranslocoService,
    private confirmationDialog: ConfirmationDialog,
    private sitesStateService: StateService
  ) {
    this.isNewApplicationNavigationEnabled$ = this.sitesStateService.featureNewApplicationNavigation$;
  }

  ngOnInit() {
    this.sites$ = this.sitesFacade.sites$;
    this.isPanelOpen$ = this.sitesFacade.isPanelOpen$;
    this.isSpinnerVisible$ = this.sitesFacade.isBusy$;
    this.sitesFacade.siteFormAlteredStatus$.pipe(takeWhile(() => this.alive)).subscribe((submitSiteStatus) => {
      if (submitSiteStatus) {
        this.sitesPanel.reset();
      }
    });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  composeSiteAddress = (site: Site) => {
    let translatedCountryName: string = '';
    if (Object.keys(this.transloco.translateObject('countries')).includes(site.country)) {
      translatedCountryName = this.transloco.translate('countries.' + site.country);
    }

    return [site.addressLine1, site.addressLine2, site.city, site.stateProvince, site.postalCode, translatedCountryName]
      .filter(Boolean)
      .join(', ');
  };

  createNewSite() {
    this.router.navigate(['sites/details']);
  }

  editSelectedSite(event) {
    this.router.navigate(['sites/details'], { queryParams: { id: event.data.id } });
  }

  onOpenSitesPanel() {
    this.selectedSite = {
      id: '',
      name: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    this.sitesFacade.openPanel();
  }

  onCloseSitesPanel() {
    this.sitesFacade.closePanel();
  }

  onSaveSite(site: Site) {
    this.sitesFacade.saveSite(site);
  }

  openSitePanelForEdit(event: any) {
    this.selectedSite = { ...event.data }; //needed for change detection when selecting the same row
    this.sitesFacade.openPanel();
  }

  onDeleteSite(siteId: string) {
    this.sitesFacade.deleteSite(siteId);
  }

  onSiteFormChanged(formChanged: { isChangedForm: boolean; isEdit: boolean }) {
    this.isFormChanged = formChanged.isChangedForm;
    this.isEdit = formChanged.isEdit;
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.isFormChanged) {
      this.sitesFacade.closePanel();
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.quitDialog().afterClosed$.subscribe((dialogResult: any) => {
      if (dialogResult) {
        this.sitesFacade.closePanel();
      }
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  quitDialog() {
    return this.isEdit
      ? this.confirmationDialog.quitEditConfirmation()
      : this.confirmationDialog.quitCreateConfirmation();
  }
}
