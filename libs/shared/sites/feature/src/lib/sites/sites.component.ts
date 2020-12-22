import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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

  constructor(private sitesFacade: SitesFacade, private router: Router) {}

  ngOnInit() {
    this.sites$ = this.sitesFacade.sites$;
  }

  composeSiteAddress(site: Site) {
    return [site.addressLine1, site.addressLine2, site.city, site.stateProvince, site.postalCode, site.country]
      .filter(Boolean)
      .join(', ');
  }

  createNewSite() {
    this.router.navigate(['sites/details']);
  }

  editSelectedSite(event) {
    this.router.navigate(['sites/details'], { queryParams: { id: event.data.id } });
  }
}
