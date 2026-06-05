import { Injectable, Signal, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Actions, ofType } from '@ngrx/effects';
import { filter, firstValueFrom, map, take } from 'rxjs';
import { Observable } from 'rxjs';

@Injectable()
export class GridViewsFacade {
  // ── Global (not per-grid) ─────────────────────────────────────────────────
  private readonly _isGridEdited = signal(false);
  readonly isGridEdited: Signal<boolean> = this._isGridEdited.asReadonly();

  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  isPopupVisible$ = this.store.select(GridViewsSelectors.isPopupVisible);
  // ── Observables (per gridId) ────────────────────────────────────────────────

  views$(gridId?: string): Observable<View[]> {
    return this.store.select(GridViewsSelectors.getViews(gridId));
  }

  selectedView$(gridId?: string): Observable<View | undefined> {
    return this.store.select(GridViewsSelectors.getSelectedView(gridId));
  }

  isGridViewUpdated$(gridId?: string): Observable<boolean> {
    return this.store.select(GridViewsSelectors.isGridViewUpdated(gridId));
  }

  isApplicationSettingsGroupExists$(gridId?: string): Observable<boolean | undefined> {
    return this.store.select(GridViewsSelectors.getIsApplicationSettingsGroupExists(gridId));
  }

  // ── Signals (per gridId) ────────────────────────────────────────────────────

  selectedViewSignal(gridId?: string): Signal<View | undefined> {
    return toSignal(this.selectedView$(gridId), { initialValue: undefined });
  }

  isGridViewUpdatedSignal(gridId?: string): Signal<boolean> {
    return toSignal(this.isGridViewUpdated$(gridId), { initialValue: false });
  }

  // ── Events (per gridId) ─────────────────────────────────────────────────────

  saveGridViewSuccessEvent$(gridId?: string): Observable<View> {
    return this.actions$.pipe(
      ofType(GridViewsActions.saveGridViewSuccess),
      filter((a) => a.gridId === gridId),
      map((a) => a.view)
    );
  }

  deleteGridViewSuccessEvent$(gridId?: string): Observable<View> {
    return this.actions$.pipe(
      ofType(GridViewsActions.deleteGridViewSuccess),
      filter((a) => a.gridId === gridId),
      map((a) => a.deletedView)
    );
  }

  updateGridViewSuccessEvent$(gridId?: string): Observable<View> {
    return this.actions$.pipe(
      ofType(GridViewsActions.updateGridViewSuccess),
      filter((a) => a.gridId === gridId),
      map((a) => a.view)
    );
  }

  gridViewSaveFailureEvent$(gridId?: string): Observable<any> {
    return this.actions$.pipe(
      ofType(GridViewsActions.updateGridViewFailure, GridViewsActions.saveGridViewFailure),
      filter((a) => a.gridId === gridId),
      map((a) => a.error)
    );
  }

  // ── Dispatch ─────────────────────────────────────────────────────────────────

  showCreateViewDialog(show: boolean): void {
    this.store.dispatch(GridViewsActions.showCreateViewDialog({ show }));
  }

  getAllGridViews(gridId?: string): void {
    this.store.dispatch(GridViewsActions.getAllGridViews({ gridId }));
  }

  saveGridView(view: View, gridId?: string): void {
    this.store.dispatch(GridViewsActions.saveGridView({ gridId, view }));
  }

  getGridViewById(id: string, gridId?: string): void {
    this.store.dispatch(GridViewsActions.getGridViewById({ gridId, id }));
  }

  updateGridView(id: string, propertyPath: string, value: any, gridId?: string): void {
    this.store.dispatch(GridViewsActions.updateGridView({ gridId, id, propertyPath, value }));
  }

  deleteGridView(id: string, gridId?: string): void {
    this.store.dispatch(GridViewsActions.deleteGridView({ gridId, id }));
  }

  setSelectedView(view: View, gridId?: string): void {
    this.store.dispatch(GridViewsActions.setSelectedView({ gridId, view }));
  }

  checkApplicationSettingsGroupExists(gridId?: string): void {
    this.store.dispatch(GridViewsActions.checkAppSettingsGroupExists({ gridId }));
  }

  setIsGridUpdated(isUpdated: boolean, gridId?: string): void {
    this.store.dispatch(GridViewsActions.setIsGridUpdated({ gridId, isUpdated }));
  }

  setDefaultView(defaultView: View, gridId?: string): void {
    this.store.dispatch(GridViewsActions.setDefaultView({ gridId, defaultView }));
  }

  loadSelectedViewGridConfig(gridId?: string): Promise<any> {
    return firstValueFrom(
      this.store.select(GridViewsSelectors.getSelectedViewGridConfig(gridId)).pipe(
        filter((gridConfig) => gridConfig !== undefined),
        take(1)
      )
    );
  }

  setGridEdited(isGridEdited: boolean): void {
    this._isGridEdited.set(isGridEdited);
  }
}
