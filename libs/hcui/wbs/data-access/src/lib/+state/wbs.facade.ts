import { wbsQuery } from './wbs.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';
import * as WbsActions from './wbs.actions';

@Injectable({
  providedIn: 'root',
})
export class WbsFacade {
  customerWbsNodes$ = this.store.select(wbsQuery.getNodes);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);

  constructor(private store: Store<WbsPartialState>) {}

  getWbsReferenceData(region: string, industry: string, treeName: string) {
    return this.store.select(wbsQuery.getWbsByRegionIndustryName, {
      region: region,
      industry: industry,
      treeName: treeName,
    });
  }

  prepareNodeCreation(nodeName: string) {
    this.store.dispatch(WbsActions.prepareNodeCreation({ nodeName: nodeName }));
  }
}
