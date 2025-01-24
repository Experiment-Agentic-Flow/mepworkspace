import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as MepGridViewsActions from './mep-grid-views.actions';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';
import { MepGridViewsPartialState } from './mep-grid-views.reducer';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Actions, ofType } from "@ngrx/effects";
import { map } from 'rxjs';

@Injectable()
export class MepGridViewsFacade {
  isPopupVisible$ = this.store.select(MepGridViewsSelectors.isPopupVisible);
  views$ = this.store.select(MepGridViewsSelectors.getViews);
  selectedView$ = this.store.select(MepGridViewsSelectors.getSelectedView);
  isGridViewUpdated$ = this.store.select(MepGridViewsSelectors.isGridViewUpdated);
  isApplicationSettingsGroupExists$ = this.store.select(MepGridViewsSelectors.getIsApplicationSettingsGroupExists);
  saveMepGridViewSuccessEvent$ = this.actions$.pipe(
    ofType(MepGridViewsActions.saveMepGridViewSuccess),
    map(action => action.view)
  );
  deleteMepGridViewSuccessEvent$ = this.actions$.pipe(
    ofType(MepGridViewsActions.deleteMepGridViewSuccess),
    map(action => action.deletedView)
  );

  constructor(private store: Store<MepGridViewsPartialState>, private readonly actions$: Actions) {}

  async loadSelectedViewGridConfig() {
    if (this.store) {
      return await this.store
        .pipe(select(MepGridViewsSelectors.getSelectedViewGridConfig))
        .toPromise();
    }
  }

  showCreateViewDialog(show: boolean) {
    this.store.dispatch(MepGridViewsActions.showCreateViewDialog({ show }));
  }

  getAllMepGridViews(groupKey: string) {
    this.store.dispatch(MepGridViewsActions.getAllMepGridViews({ groupKey }));
  }

  saveMepGridView(groupKey: string, view: View) {
    this.store.dispatch(MepGridViewsActions.saveMepGridView({ groupKey, view }));
  }

  getMepGridViewById(groupKey: string, id: string) {
    this.store.dispatch(MepGridViewsActions.getMepGridViewById({ groupKey, id }));
  }

  updateMepGridView(groupKey: string, id: string, propertyPath: string, value: any) {
    this.store.dispatch(MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value }));
  }

  deleteMepGridView(groupKey: string, id: string) {
    this.store.dispatch(MepGridViewsActions.deleteMepGridView({ groupKey, id }));
  }

  setSelectedView(view: View) {
    this.store.dispatch(MepGridViewsActions.setSelectedView({ view }));
  }

  checkApplicationSettingsGroupExists(groupKey: string) {
    this.store.dispatch(MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey }));
  }

  setIsGridUpdated(isUpdated: boolean){
    this.store.dispatch(MepGridViewsActions.setIsGridUpdated({ isUpdated }));
  }

  setDefaultView(defaultView: View){
    this.store.dispatch(MepGridViewsActions.setDefaultView({ defaultView }));
  }
}
