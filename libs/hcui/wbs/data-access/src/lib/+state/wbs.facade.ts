import { WbsNode } from './../models/wbs-node.model';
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

  constructor(private store: Store<WbsPartialState>) {}

  getWbsReferenceData(region: string, industry: string, treeName: string) {
    return this.store.select(wbsQuery.getWbsByRegionIndustryName, {
      region: region,
      industry: industry,
      treeName: treeName,
    });
  }

  createNode(wbsNode: WbsNode) {
    this.store.dispatch(WbsActions.createNode({ newNode: wbsNode }));
  }
}
