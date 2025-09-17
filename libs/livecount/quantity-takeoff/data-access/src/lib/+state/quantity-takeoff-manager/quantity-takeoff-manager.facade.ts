import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem, RestoreTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';
import { map, Subject, merge } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { TakeoffDataPublishRequest } from '../../models/takeoff-publish-data-request';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { toSignal } from '@angular/core/rxjs-interop';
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
  connectModelsDataDownloaded$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataDownloaded);
  connectModelsDataProcessed$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataProcessed);
  getFieldsToProject$ = this.store.select(quantityTakeoffManagerQuery.getFieldsToProject);
  publishTakeoffDataResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.publishTakeoffDataSuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.publishTakeoffDataFailure),
      map(() => ({ isSuccess: false }))
    )
  );
  addTakeoffEntryResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.addTakeoffEntrySuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.addTakeoffEntryFailure),
      map(() => ({ isSuccess: false }))
    )
  );
  private destroy$ = new Subject<void>();
  // Creating a writable signal for is3DViewVisible
  is3DViewVisible = toSignal(this.show3DView$);

  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  is3DViewEnabled(): boolean {
    return this.is3DViewVisible();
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

  deleteQuantityTakeoffItem(deleteRequest: ChangeSetUpdateRequest) {
    this.store.dispatch(quantityTakeoffManagerAction.itemDelete({ deleteRequest }));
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

  set3DView(value: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DView({ value }));
  }

  downloadConnectModelsData(jobModelsList: Model3D[]) {
    this.store.dispatch(quantityTakeoffManagerAction.downloadConnectModels({ jobModelsList }));
  }

  processModelUpdates(jobModelsList: Model3D[]) {
    this.store.dispatch(quantityTakeoffManagerAction.processModelUpdates({ jobModelsList }));
  }

  publishTakeoffData(takeoffDataPublishRequest: TakeoffDataPublishRequest) {
    this.store.dispatch(quantityTakeoffManagerAction.publishTakeoffData({ takeoffDataPublishRequest }));
  }

  setFieldsToProject(value: (keyof ConnectFileItem)[]) {
    this.store.dispatch(quantityTakeoffManagerAction.setFieldsToProject({ value }));
  }

  addTakeoffEntry(manualTakeoffEntries: ConnectFileItem[]) {
    this.store.dispatch(quantityTakeoffManagerAction.addTakeoffEntry({ manualTakeoffEntries }));
  }

  ngOnDestroy() {
    this.destroy$.next();
  }
}
