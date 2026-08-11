import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { map, merge } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import {
  IMergeTakeoffItemsPayload,
  PropertyResetRequest,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable()
export class QuantityTakeoffManagerFacade {
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  objects3DIdentifiers$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DIdentifiers);
  isDrawingSelected$ = this.store.select(quantityTakeoffManagerQuery.getDrawingSelection);
  show3DView$ = this.store.select(quantityTakeoffManagerQuery.select3DView);
  connectModelsDataProcessed$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataProcessed);
  getFieldsToProject$ = this.store.select(quantityTakeoffManagerQuery.getFieldsToProject);
  isQuantityTakeoffLoading = this.store.selectSignal(quantityTakeoffManagerQuery.getIsQuantityTakeoffLoading);
  selectedRows$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRows);
  selectedRows = this.store.selectSignal(quantityTakeoffManagerQuery.getSelectedRows);

  /** Emits when a resetProperty action is dispatched — used to trigger beginCustomLoading. */
  resetProperty$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.resetProperty));

  /** Emits { isSuccess } when reset completes (success or failure). */
  resetPropertyResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.resetPropertySuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.resetPropertyFailure),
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
  mergeTakeoffItemsResponse$ = merge(
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.mergeTakeoffItemsSuccess),
      map(() => ({ isSuccess: true }))
    ),
    this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.mergeTakeoffItemsFailure),
      map(() => ({ isSuccess: false }))
    )
  );

  loadTakeoffManager$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.loadTakeoffManager));

  takeoffManagerLoadedSuccess$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess));

  clearRowsSelection$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.clearRowsSelection));

  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  resetProperty(propertyResetRequest: PropertyResetRequest) {
    this.store.dispatch(quantityTakeoffManagerAction.resetProperty({ propertyResetRequest }));
  }

  clearDrawingSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearDrawingSelected());
  }

  set3DView(value: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DView({ value }));
  }

  loadQuantityTakeoffData(jobModelsList: Model3D[]) {
    this.store.dispatch(quantityTakeoffManagerAction.loadQuantityTakeoffData({ jobModelsList }));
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

  mergeTakeoffItems(payload: IMergeTakeoffItemsPayload) {
    this.store.dispatch(quantityTakeoffManagerAction.mergeTakeoffItems({ payload }));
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

  loadTakeoffManager(parentId?: string) {
    this.store.dispatch(quantityTakeoffManagerAction.loadTakeoffManager({ parentId }));
  }

  takeoffManagerLoadedSuccess(parentId?: string) {
    this.store.dispatch(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess({ parentId }));
  }

  rowsSelected(items: Array<QuantityTakeoffItem>, parentId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.rowsSelected({ items, parentId }));
  }

  clearRowsSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearRowsSelection());
  }
}
