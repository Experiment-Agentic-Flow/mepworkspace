import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { loadSites } from './sites.actions';
import { SitesState } from './sites.reducer';
import { sitesQuery } from './sites.selectors';
import * as SitesActions from './sites.actions';
import { Site } from '@hcworkspace/shared/platform/mep-sites/model';

@Injectable()
export class SitesFacade {
  constructor(private store: Store<SitesState>) {}

  sites$ = this.store.select(sitesQuery.getSites);
  loadedSitesStatus$ = this.store.select(sitesQuery.getLoadedSitesStatus);
  isBusy$ = this.store.select(sitesQuery.getStatus);
  isPanelOpen$ = this.store.select(sitesQuery.getStatusPanel);
  siteFormAlteredStatus$ = this.store.select(sitesQuery.getSiteFormAlteredStatus);

  loadSites() {
    this.store.dispatch(loadSites());
  }

  saveSite(site: Site) {
    this.store.dispatch(SitesActions.saveSite({ payload: site }));
  }

  deleteSite(siteId: string) {
    this.store.dispatch(SitesActions.deleteSite({ payload: siteId }));
  }

  openPanel() {
    this.store.dispatch(SitesActions.openPanel());
  }

  closePanel() {
    this.store.dispatch(SitesActions.closePanel());
  }
}
