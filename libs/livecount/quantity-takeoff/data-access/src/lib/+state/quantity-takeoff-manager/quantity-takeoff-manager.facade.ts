import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { map, merge } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { TakeoffDataPublishRequest } from '../../models/takeoff-publish-data-request';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
/**
 * Ngrx facade for the TakeoffManagerComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffManagerFacade {
  selectedRowItem$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRowItem);
  isTakeoffItemDeleted$ = this.store.select(quantityTakeoffManagerQuery.getIsTakeoffItemDeleted);
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  isGridEdited$ = this.store.select(quantityTakeoffManagerQuery.getIsGridEdited);
  objects3DToHighlight$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
  getPropertyCellDataToReset$ = this.store.select(quantityTakeoffManagerQuery.getPropertyCellDataToReset);
  isPropertyChangesetRemoved$ = this.store.select(quantityTakeoffManagerQuery.getPropertyChangesetRemovalResult);
  isDrawingSelected$ = this.store.select(quantityTakeoffManagerQuery.getDrawingSelection);
  show3DView$ = this.store.select(quantityTakeoffManagerQuery.select3DView);
  connectModelsDataProcessed$ = this.store.select(quantityTakeoffManagerQuery.getConnectModelsDataProcessed);
  getFieldsToProject$ = this.store.select(quantityTakeoffManagerQuery.getFieldsToProject);
  isElementResetting$ = this.store.select(quantityTakeoffManagerQuery.getIsElementResetting);
  isQuantityTakeoffLoading = this.store.selectSignal(quantityTakeoffManagerQuery.getIsQuantityTakeoffLoading);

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

  loadTakeoffManager$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.loadTakeoffManager));

  takeoffManagerLoadedSuccess$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.takeoffManagerLoadedSuccess));

  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  rowSelected(value: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.rowSelected({ value }));
  }

  clearRowSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearRowSelection());
  }

  resetIsTakeoffItemDeleted() {
    this.store.dispatch(quantityTakeoffManagerAction.resetIsTakeoffItemDeleted());
  }

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  setGridEdited(edited: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.setGridEdited({ edited }));
  }

  set3DObjectsToHighlight(value: Objects3DIdentifier) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DObjectsToHighlight({ value }));
  }

  clear3DObjectsToHighlight() {
    this.store.dispatch(quantityTakeoffManagerAction.clear3DObjectsToHighlight());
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

  publishTakeoffData(takeoffDataPublishRequest: TakeoffDataPublishRequest) {
    this.store.dispatch(quantityTakeoffManagerAction.publishTakeoffData({ takeoffDataPublishRequest }));
  }

  setFieldsToProject(value: (keyof ConnectFileItem)[]) {
    this.store.dispatch(quantityTakeoffManagerAction.setFieldsToProject({ value }));
  }

  addTakeoffEntry(manualTakeoffEntries: ConnectFileItem[], parentToUpdate?: ConnectFileItem) {
    this.store.dispatch(quantityTakeoffManagerAction.addTakeoffEntry({ manualTakeoffEntries, parentToUpdate }));
  }

  deleteTakeoffEntry(itemToDelete: ConnectFileItem, parentToUpdate?: ConnectFileItem) {
    this.store.dispatch(quantityTakeoffManagerAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate }));
  }

  createDeleteTakeoffEntrySignalRConnection() {
    this.store.dispatch(quantityTakeoffManagerAction.createDeleteTakeoffEntrySignalRConnection());
  }

  disconnectDeleteTakeoffEntrySignalR() {
    this.store.dispatch(quantityTakeoffManagerAction.disconnectDeleteTakeoffEntrySignalR());
  }

  createSaveTakeoffWithAnnotationsSignalRConnection() {
    this.store.dispatch(
      quantityTakeoffManagerAction.createSaveTakeoffWithAnnotationsSignalRConnection()
    );
  }

  disconnectSaveTakeoffWithAnnotationsSignalR() {
    this.store.dispatch(quantityTakeoffManagerAction.disconnectSaveTakeoffWithAnnotationsSignalR());
  }

  updateTakeoffEntry(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ) {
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
}
