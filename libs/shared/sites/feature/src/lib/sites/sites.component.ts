import { TranslocoService } from '@ngneat/transloco';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-sites',
  templateUrl: './sites.component.html',
  styleUrls: ['./sites.component.scss'],
})
export class SitesComponent implements OnInit {
  sites$: Observable<Site[]>;
  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  selectedSite: Site;

  constructor(private sitesFacade: SitesFacade, private router: Router, private transloco: TranslocoService) {}

  ngOnInit() {
    this.sites$ = this.sitesFacade.sites$;
    this.isPanelOpen$ = this.sitesFacade.isPanelOpen$;
    this.isSpinnerVisible$ = this.sitesFacade.isBusy$;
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
}
