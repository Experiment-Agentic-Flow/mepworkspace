import { wbsQuery } from './wbs.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';

@Injectable({
  providedIn: 'root'
})
export class WbsFacade {
  customerReferenceTreeId$ = this.store.select(wbsQuery.getReferenceDataTreeId);
  customerWbsNodes$ = this.store.select(wbsQuery.getNodes);

  constructor(private store: Store<WbsPartialState>) {}

  getWbsByRegionIndustryName(region: string, industry: string, treeName: string) {
    return this.store.select(wbsQuery.getWbsByRegionIndustryName, {
      region: region,
      industry: industry,
      treeName: treeName
    });
  }
}
