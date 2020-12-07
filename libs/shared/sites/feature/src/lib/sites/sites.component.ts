import { Component, OnInit } from '@angular/core';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-sites',
  templateUrl: './sites.component.html',
  styleUrls: ['./sites.component.scss']
})
export class SitesComponent implements OnInit {
  sites$: Observable<Site[]>;

  constructor(private sitesFacade: SitesFacade) {}

  ngOnInit() {
    this.sites$ = this.sitesFacade.sites$;
  }

  composeSiteAddress(site: Site) {
    return [site.addressLine1, site.addressLine2, site.city, site.stateProvinceRegion, site.zipPostalCode, site.country]
      .filter(Boolean)
      .join(', ');
  }
}
