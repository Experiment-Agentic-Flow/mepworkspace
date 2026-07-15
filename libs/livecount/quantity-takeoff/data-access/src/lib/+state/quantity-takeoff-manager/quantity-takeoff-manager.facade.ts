import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { map, merge } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable()
export class QuantityTakeoffManagerFacade {
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  objects3DIdentifiers$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DIdentifiers);
  getPropertyCellDataToReset$ = this.store.select(quantityTakeoffManagerQuery.getPropertyCellDataToReset);
  isPropertyChangesetRemoved$ = this.store.select(quantityTakeoffManagerQuery.getPropertyChangesetRemovalResult);
  isDrawingSelected$ = this.store.select(quantityTakeoffManagerQuery.getDrawingSelection);
  show3DView$ = this.store.select(quantityTakeoffManagerQuery.select3DView);
  connectModelsDataProcessed$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataProcessed);
  getFieldsToProject$ = this.store.select(quantityTakeoffManagerQuery.getFieldsToProject);
  isElementResetting$ = this.store.select(quantityTakeoffManagerQuery.getIsElementResetting);
  isQuantityTakeoffLoading = this.store.selectSignal(quantityTakeoffManagerQuery.getIsQuantityTakeoffLoading);
  selectedRows$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRows);
  selectedRows = this.store.selectSignal(quantityTakeoffManagerQuery.getSelectedRows);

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
  updateTakeoffEntryResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.updateTakeoffEntrySuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.updateTakeoffEntryFailure),
      map(() => ({ isSuccess: false }))
    )
  );
  deleteTakeoffEntriesResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.deleteTakeoffEntriesSuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.deleteTakeoffEntriesFailure),
      map(() => ({ isSuccess: false }))
    )
  );

  loadTakeoffManager$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.loadTakeoffManager));

  takeoffManagerLoadedSuccess$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess));

  rowsSelected$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.rowsSelected));

  clearRowsSelection$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.clearRowsSelection));

  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  resetProperty(propertyResetRequest: any) {
    this.store.dispatch(quantityTakeoffManagerAction.resetProperty({ propertyResetRequest }));
  }

  removePropertyChangeset(removePropertyChangesetRequest: ChangeSetUpdateRequest) {
    this.store.dispatch(quantityTakeoffManagerAction.removePropertyChangeset({ removePropertyChangesetRequest }));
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

  setFieldsToProject(value: (keyof ConnectFileItem)[]) {
    this.store.dispatch(quantityTakeoffManagerAction.setFieldsToProject({ value }));
  }

  addTakeoffEntry(manualTakeoffEntries: ConnectFileItem[], parentToUpdate?: ConnectFileItem) {
    this.store.dispatch(quantityTakeoffManagerAction.addTakeoffEntry({ manualTakeoffEntries, parentToUpdate }));
  }

  deleteTakeoffEntries(entriesToDelete: ConnectFileItem[], updatedParents: ConnectFileItem[]) {
    this.store.dispatch(quantityTakeoffManagerAction.deleteTakeoffEntries({ entriesToDelete, updatedParents }));
  }

  handleDeleteTakeoffEntriesSignalRSuccess(transactionId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.deleteTakeoffEntriesSignalRSuccess({ transactionId }));
  }

  handleDeleteTakeoffEntriesSignalRFailure(error: string) {
    this.store.dispatch(quantityTakeoffManagerAction.deleteTakeoffEntriesSignalRFailure({ error: new Error(error) }));
  }

  handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds: string[]) {
    this.store.dispatch(quantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds }));
  }

  handleSaveTakeoffWithAnnotationsSignalRFailure(error: string) {
    this.store.dispatch(quantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRFailure({ errorMessage: error }));
  }

  updateTakeoffEntry(itemToUpdate: ConnectFileItem, propertyName: string, parentToUpdate?: ConnectFileItem) {
    this.store.dispatch(
      quantityTakeoffManagerAction.updateTakeoffEntry({
        itemToUpdate,
        propertyName,
        parentToUpdate,
      })
    );
  }

  elementResetCompleted() {
    this.store.dispatch(quantityTakeoffManagerAction.elementResetCompleted());
  }

  loadTakeoffManager(parentId?: string) {
    this.store.dispatch(quantityTakeoffManagerAction.loadTakeoffManager({ parentId }));
  }

  takeoffManagerLoadedSuccess(parentId?: string) {
    this.store.dispatch(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess({ parentId }));
  }

  rowsSelected(items: Array<QuantityTakeoffItem>, parentId: string, multiselectEnabled: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.rowsSelected({ items, parentId, multiselectEnabled }));
  }

  clearRowsSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearRowsSelection());
  }
}
