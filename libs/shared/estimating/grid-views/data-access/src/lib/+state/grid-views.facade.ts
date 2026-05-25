import { Injectable, Signal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import { GridViewsPartialState } from './grid-views.reducer';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Actions, ofType } from "@ngrx/effects";
import { filter, firstValueFrom, map, take } from 'rxjs';

@Injectable()
export class GridViewsFacade {
  isPopupVisible$ = this.store.select(GridViewsSelectors.isPopupVisible);
  views$ = this.store.select(GridViewsSelectors.getViews);
  selectedView$ = this.store.select(GridViewsSelectors.getSelectedView);
  readonly selectedView = toSignal(this.selectedView$, { initialValue: undefined as View | undefined });
  isGridViewUpdated$ = this.store.select(GridViewsSelectors.isGridViewUpdated);
  readonly isGridViewUpdated = toSignal(this.isGridViewUpdated$, { initialValue: false });
  isApplicationSettingsGroupExists$ = this.store.select(GridViewsSelectors.getIsApplicationSettingsGroupExists);
  saveGridViewSuccessEvent$ = this.actions$.pipe(
    ofType(GridViewsActions.saveGridViewSuccess),
    map(action => action.view)
  );
  deleteGridViewSuccessEvent$ = this.actions$.pipe(
    ofType(GridViewsActions.deleteGridViewSuccess),
    map(action => action.deletedView)
  );
  updateGridViewSuccessEvent$ = this.actions$.pipe(
    ofType(GridViewsActions.updateGridViewSuccess)
  );
  updateGridViewFailureEvent$ = this.actions$.pipe(
    ofType(GridViewsActions.updateGridViewFailure)
  );
  saveGridViewFailureEvent$ = this.actions$.pipe(
    ofType(GridViewsActions.saveGridViewFailure)
  );
  private readonly _isGridEdited = signal(false);
  readonly isGridEdited: Signal<boolean> = this._isGridEdited.asReadonly();

  constructor(private store: Store<GridViewsPartialState>, private readonly actions$: Actions) {}

  loadSelectedViewGridConfig = async (): Promise<any> => {
    return await firstValueFrom(
      this.store.select(GridViewsSelectors.getSelectedViewGridConfig).pipe(
        filter((gridConfig) => gridConfig !== undefined),
        take(1)
      )
    );
  }

  showCreateViewDialog(show: boolean) {
    this.store.dispatch(GridViewsActions.showCreateViewDialog({ show }));
  }

  getAllGridViews() {
    this.store.dispatch(GridViewsActions.getAllGridViews());
  }

  saveGridView(view: View) {
    this.store.dispatch(GridViewsActions.saveGridView({ view }));
  }

  getGridViewById(id: string) {
    this.store.dispatch(GridViewsActions.getGridViewById({ id }));
  }

  updateGridView(id: string, propertyPath: string, value: any) {
    this.store.dispatch(GridViewsActions.updateGridView({ id, propertyPath, value }));
  }

  deleteGridView(id: string) {
    this.store.dispatch(GridViewsActions.deleteGridView({ id }));
  }

  setSelectedView(view: View) {
    this.store.dispatch(GridViewsActions.setSelectedView({ view }));
  }

  checkApplicationSettingsGroupExists() {
    this.store.dispatch(GridViewsActions.checkAppSettingsGroupExists());
  }

  setIsGridUpdated(isUpdated: boolean){
    this.store.dispatch(GridViewsActions.setIsGridUpdated({ isUpdated }));
  }

  setDefaultView(defaultView: View){
    this.store.dispatch(GridViewsActions.setDefaultView({ defaultView }));
  }
  
  setGridEdited(isGridEdited: boolean): void {
    this._isGridEdited.set(isGridEdited);
  }
}
