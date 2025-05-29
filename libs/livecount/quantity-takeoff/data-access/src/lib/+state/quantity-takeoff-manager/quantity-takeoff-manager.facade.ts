import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import {
  ApplyActivatedProperties,
  QuantityTakeoffItem,
  RestoreTakeoffQuantity,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { map, Observable, shareReplay, Subject, takeUntil } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
/**
 * Ngrx facade for the TakeoffManagerComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffManagerFacade {
  isTakeoffManagerLoaded$ = this.store.select(quantityTakeoffManagerQuery.getTakeoffManagerLoaded);
  selectedRowItem$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRowItem);
  isTakeoffItemDeleted$ = this.store.select(quantityTakeoffManagerQuery.getIsTakeoffItemDeleted);
  quantityTakeoffIdsForDeletion$ = this.store.select(quantityTakeoffManagerQuery.getQuantityTakeoffIdsForDeletion);
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  isGridEdited$ = this.store.select(quantityTakeoffManagerQuery.getIsGridEdited);
  objects3DToHighlight$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
  isQuantityRestored$ = this.store.select(quantityTakeoffManagerQuery.getRestoreQuantityStatus);
  isDrawingSelected$ = this.store.select(quantityTakeoffManagerQuery.getDrawingSelection);
  show3DView$ = this.store.select(quantityTakeoffManagerQuery.select3DView);
  connectModelsDownloaded$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataDownloaded);
  connectModelsDataProcessed$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataProcessed);
  activeProperties$: Observable<any>;
  private destroy$ = new Subject<void>();
  constructor(
    private store: Store<any>,
    private actions$: Actions,
  ) {
    this.activeProperties$ = this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.loadActivePropertiesSuccess),
      map((action) => action.activeProperties),
      shareReplay(1),
      takeUntil(this.destroy$)
    );
  }

  rowSelected(value: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.rowSelected({ value }));
  }

  resetIsTakeoffManagerLoaded() {
    this.store.dispatch(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());
  }

  resetQuantityTakeoffIdsAndIsTakeoffItemDeleted() {
    this.store.dispatch(quantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted());
  }

  deleteQuantityTakeoffItem(id: string) {
    this.store.dispatch(quantityTakeoffManagerAction.itemDelete({ id }));
  }

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  setGridEdited(edited: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.setGridEdited({ edited }));
  }

  set3DObjectsToHighlight(value: number[]) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DObjectsToHighlight({ value }));
  }

  clear3DObjectsToHighlight() {
    this.store.dispatch(quantityTakeoffManagerAction.clear3DObjectsToHighlight());
  }

  restoreQuantity(restoreRequest: RestoreTakeoffQuantity) {
    this.store.dispatch(quantityTakeoffManagerAction.restoreQuantity({ restoreRequest: restoreRequest }));
  }
  
  clearDrawingSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearDrawingSelected());
  }

  applyActivatedProperties(applyActivatedProperties: ApplyActivatedProperties) {
    this.store.dispatch(quantityTakeoffManagerAction.applyActivatedProperties({ applyActivatedProperties: applyActivatedProperties }));
  }

  set3DView(value: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DView({ value }));
  }

  loadActiveProperties(estimateId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.loadActiveProperties({ estimateId }));
  }

  downloadConnectModelsData(jobModelsList: Model3D[]) {
    this.store.dispatch(quantityTakeoffManagerAction.downloadConnectModels({jobModelsList}));
  }

  processConnectFilesData(jobModelsList: Model3D[]) {
    this.store.dispatch(quantityTakeoffManagerAction.processConnectFilesData({ jobModelsList }));
  }

  ngOnDestroy() {
    this.destroy$.next();
  }
}
