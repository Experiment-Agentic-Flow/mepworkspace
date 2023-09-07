import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as MepGridViewsActions from './mep-grid-views.actions';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';
import { MepGridViewsPartialState } from './mep-grid-views.reducer';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Injectable()
export class MepGridViewsFacade {
  isPopupVisible$ = this.store.pipe(select(MepGridViewsSelectors.isPopupVisible));
  views$ = this.store.pipe(select(MepGridViewsSelectors.getViews));
  selectedView$ = this.store.pipe(select(MepGridViewsSelectors.getSelectedView));
  selectedViewId$ = this.store.pipe(select(MepGridViewsSelectors.getSelectedViewId));
  isApplicationSettingsGroupExists$ = this.store.pipe(select(MepGridViewsSelectors.getIsApplicationSettingsGroupExists));

  async loadSelectedViewGridConfig() {
    if (this.store) {
      return await this.store
        .pipe(select(MepGridViewsSelectors.getSelectedViewGridConfig))
        .toPromise();
    }
  }

  toggleCreateViewDialog = (toggleDialog: boolean) =>
    this.store.dispatch(MepGridViewsActions.toggleCreateViewDialog({ state: toggleDialog }));

  getAllMepGridViews = (groupKey: string) =>
    this.store.dispatch(MepGridViewsActions.getAllMepGridViews({ groupKey }));

  saveMepGridView = (groupKey: string, view: View) =>
    this.store.dispatch(MepGridViewsActions.saveMepGridView({ groupKey, view }));

  getMepGridViewById = (groupKey: string, id: string) =>
    this.store.dispatch(MepGridViewsActions.getMepGridViewById({ groupKey, id }));

  updateMepGridView = (groupKey: string, id: string, propertyPath: string, value: any) =>
    this.store.dispatch(MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value }));

  deleteMepGridView = (groupKey: string, id: string) =>
    this.store.dispatch(MepGridViewsActions.deleteMepGridView({ groupKey, id }));

  setSelectedView = (view: View) => 
    this.store.dispatch(MepGridViewsActions.setSelectedView({ view }));  

  checkApplicationSettingsGroupExists = (groupKey: string) =>
    this.store.dispatch(MepGridViewsActions.isApplicationSettingsGroupExists({ groupKey }));  

  constructor(private store: Store<MepGridViewsPartialState>) {}
    
}
