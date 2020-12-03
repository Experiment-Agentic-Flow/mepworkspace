import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { loadSites } from './sites.actions';
import { SitesState } from './sites.reducer';
import { sitesQuery } from './sites.selectors';

@Injectable()
export class SitesFacade {
  sites$ = this.store.select(sitesQuery.getSites);
  loadedSitesStatus$ = this.store.select(sitesQuery.getLoadedSitesStatus);
  isBusy$ = this.store.select(sitesQuery.getStatus);

  constructor(private store: Store<SitesState>) {}

  loadSites() {
    this.store.dispatch(loadSites());
  }
}
