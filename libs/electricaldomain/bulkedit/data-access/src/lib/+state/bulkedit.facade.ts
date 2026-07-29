import { inject, Injectable, Signal, signal } from '@angular/core';
import { ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { select, Store } from '@ngrx/store';
import * as BulkEditActions from './bulkedit.actions';
import {
  BatchCalculateCurrentRequest,
  BulkEditExtraInfo,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
  DisplayableViewCable,
  DisplayableViewLoad,
  ViewCablePatch,
  ViewLoadPatch,
  DisplayableViewDistributionBoard,
  ViewDistributionBoardPatch,
} from './bulkedit.models';
import * as BulkEditSelectors from './bulkedit.selectors';

@Injectable()
export class BulkEditFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(BulkEditSelectors.selectBulkEditLoaded));
  allBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectAllBulkEdit));
  selectedBulkEdit$ = this.store.pipe(select(BulkEditSelectors.selectEntity));

  isWaitingForFilterSignal = this.store.selectSignal(BulkEditSelectors.selectWaitForFilter);

  // Bulk cables
  bulkCablesSignal = this.store.selectSignal(BulkEditSelectors.selectBulkCables);
  bulkCablesLoadedSignal = this.store.selectSignal(BulkEditSelectors.selectBulkCablesLoaded);

  // Row options
  rowOptionsSignal = this.store.selectSignal(BulkEditSelectors.selectRowOptions);

  // Batch update
  batchUpdatingSignal = this.store.selectSignal(BulkEditSelectors.selectBatchUpdating);
  batchUpdateErrorSignal = this.store.selectSignal(BulkEditSelectors.selectBatchUpdateError);

  // Batch apply
  batchApplyingSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplying);
  batchApplyResponseSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyResponse);
  batchApplyErrorSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyError);
  modifiedCableIdsSignal = this.store.selectSignal(BulkEditSelectors.selectModifiedCableIds);

  // Bulk protective devices
  bulkProtectiveDevicesSignal: Signal<readonly DisplayableDeviceCombination[]> = this.store.selectSignal(
    BulkEditSelectors.selectBulkProtectiveDevices
  );
  bulkProtectiveDevicesLoadedSignal = this.store.selectSignal(BulkEditSelectors.selectBulkProtectiveDevicesLoaded);
  protectiveDeviceRowOptionsSignal = this.store.selectSignal(BulkEditSelectors.selectProtectiveDeviceRowOptions);

  // Batch apply/update for protective devices
  batchUpdatingProtectiveDevicesSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchUpdatingProtectiveDevices
  );
  batchApplyingProtectiveDevicesSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchApplyingProtectiveDevices
  );
  batchApplyResponseProtectiveDevicesSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchApplyResponseProtectiveDevices
  );
  batchApplyErrorProtectiveDevicesSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchApplyErrorProtectiveDevices
  );
  modifiedProtectiveDeviceKeysSignal = this.store.selectSignal(BulkEditSelectors.selectModifiedProtectiveDeviceKeys);

  // Regulation signal( used for protective device ONLY for now - ELCAP-664)
  regulationSignal = this.store.selectSignal(BulkEditSelectors.selectRegulation);

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(BulkEditActions.initBulkEdit());
  }

  getBulkCables(projectId: string, cableIds?: string[] | undefined) {
    this.store.dispatch(BulkEditActions.getBulkCables({ projectId, cableIds }));
  }

  /**
   * Request cable options for a specific row using its current state.
   * The stateHash ensures we only call the API when the row state actually changed.
   */
  getRowCableOptionsWithCurrentState(projectId: string, cableId: string, stateHash: string, currentState: ViewCable) {
    this.store.dispatch(
      BulkEditActions.getRowCableOptionsWithCurrentState({ projectId, cableId, stateHash, currentState })
    );
  }

  getRowOptionsForCable(cableId: string) {
    return this.store.selectSignal(BulkEditSelectors.selectRowOptionsForCable(cableId));
  }

  waitForFilter() {
    this.store.dispatch(BulkEditActions.waitForFilter());
  }

  waitForFilterCompleted() {
    this.store.dispatch(BulkEditActions.waitForFilterCompleted());
  }

  waitForExtraInfo(discriminator: string) {
    this.store.dispatch(BulkEditActions.waitForExtraInfo({ discriminator }));
  }

  waitForExtraInfoCompleted() {
    this.store.dispatch(BulkEditActions.waitForExtraInfoCompleted());
  }

  /**
   * Updates a single cable row in the NgRx state after a cell edit.
   */
  updateBulkCableRow(cableId: string, changes: Partial<DisplayableViewCable>): void {
    this.store.dispatch(BulkEditActions.updateBulkCableRow({ cableId, changes }));
  }

  /**
   * Sends a batch-update PATCH for the given cables with the specified patch.
   * @param cables The pre-edit ViewCable bodies (before the user's change).
   */
  batchUpdateCables(projectId: string, cables: ViewCable[], patch: ViewCablePatch): void {
    this.store.dispatch(BulkEditActions.batchUpdateCables({ projectId, cables, patch }));
  }

  /**
   * Sends all proposed cable states to the batch-apply endpoint.
   */
  batchApplyCables(projectId: string, proposedStates: ViewCable[]): void {
    this.store.dispatch(BulkEditActions.batchApplyCables({ projectId, proposedStates }));
  }

  // Tracks whether the grid currently has active validation errors.
  readonly hasValidationErrorsSignal = signal(false);

  setValidationErrors(hasErrors: boolean): void {
    this.hasValidationErrorsSignal.set(hasErrors);
  }

  //#region Bulk protective devices methods

  getBulkProtectiveDevices(projectId: string, filter?: DeviceOwnershipFilter[] | null): void {
    this.store.dispatch(BulkEditActions.getBulkProtectiveDevices({ projectId, filter: filter ?? null }));
  }

  getRowOptionsForProtectiveDevice(ownerId: string) {
    return this.store.selectSignal(BulkEditSelectors.selectRowOptionsForProtectiveDevice(ownerId));
  }

  updateBulkProtectiveDeviceRow(
    targetRows: { ownerId: string; locationId: string }[],
    changes: Partial<DisplayableDeviceCombination>
  ): void {
    this.store.dispatch(BulkEditActions.updateBulkProtectiveDeviceRow({ targetRows, changes }));
  }

  batchUpdateProtectiveDevices(
    projectId: string,
    devices: DisplayableDeviceCombination[],
    toBeAppliedStates: DisplayableDeviceCombination[]
  ): void {
    this.store.dispatch(BulkEditActions.batchUpdateProtectiveDevices({ projectId, devices, toBeAppliedStates }));
  }

  batchApplyProtectiveDevices(projectId: string, proposedStates: DisplayableDeviceCombination[]): void {
    this.store.dispatch(BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }));
  }
  //#endregion

  // Bulk loads
  bulkLoadsSignal = this.store.selectSignal(BulkEditSelectors.selectBulkLoads);
  bulkLoadsLoadedSignal = this.store.selectSignal(BulkEditSelectors.selectBulkLoadsLoaded);
  loadRowOptionsSignal = this.store.selectSignal(BulkEditSelectors.selectLoadRowOptions);

  // Batch update/apply state for loads
  batchUpdatingLoadsSignal = this.store.selectSignal(BulkEditSelectors.selectBatchUpdatingLoads);
  batchApplyingLoadsSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyingLoads);
  modifiedLoadIdsSignal = this.store.selectSignal(BulkEditSelectors.selectModifiedLoadIds);
  batchApplyLoadsErrorSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyLoadsError);
  batchApplyLoadsResponseSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyLoadsResponse);

  // Extra columns
  extraColumnsSignal = this.store.selectSignal(BulkEditSelectors.selectExtraColumns);
  extraColumnsValuesSignal = this.store.selectSignal(BulkEditSelectors.selectExtraColumnsValues);

  getBulkLoads(projectId: string, loadIds?: string[] | null): void {
    this.store.dispatch(BulkEditActions.getBulkLoads({ projectId, loadIds }));
  }

  getRowLoadOptionsWithCurrentState(projectId: string, loadId: string, stateHash: string, currentState: any) {
    this.store.dispatch(
      BulkEditActions.getRowLoadOptionsWithCurrentState({ projectId, loadId, stateHash, currentState })
    );
  }

  getRowOptionsForLoad(loadId: string) {
    return this.store.selectSignal(BulkEditSelectors.selectRowOptionsForLoad(loadId));
  }

  updateBulkLoadRow(loadId: string, changes: Partial<DisplayableViewLoad>): void {
    this.store.dispatch(BulkEditActions.updateBulkLoadRow({ loadId, changes }));
  }

  /**
   * Sends a batch-update PATCH for the given loads with the specified patch.
   * @param loads The pre-edit ViewLoad bodies (before the user's change).
   */
  batchUpdateLoads(projectId: string, loads: ViewLoad[], patch: ViewLoadPatch): void {
    this.store.dispatch(BulkEditActions.batchUpdateLoads({ projectId, loads, patch }));
  }

  /**
   * Calculates the current value for multiple loads in a batch.
   */
  batchCalculateCurrent(request: BatchCalculateCurrentRequest): void {
    this.store.dispatch(BulkEditActions.batchCalculateCurrent({ request }));
  }

  /**
   * Sends all proposed load states to the batch-apply endpoint.
   */
  batchApplyLoads(projectId: string, proposedStates: ViewLoad[]): void {
    this.store.dispatch(BulkEditActions.batchApplyLoads({ projectId, proposedStates }));
  }

  updateExtraInfo(extraInfo: BulkEditExtraInfo): void {
    this.store.dispatch(BulkEditActions.updateExtraInfo({ ExtraInfo: extraInfo }));
  }

  //Bulk edit Distribution Boards
  batchUpdateDistributionBoardsSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchUpdatingDistributionBoards
  );
  batchApplyDistributionBoardsSignal = this.store.selectSignal(BulkEditSelectors.selectBatchApplyingDistributionBoards);
  bulkDistributionBoardsSignal = this.store.selectSignal(BulkEditSelectors.selectBulkDistributionBoards);
  bulkDistributionBoardsLoadedSignal = this.store.selectSignal(BulkEditSelectors.selectBulkDistributionBoardsLoaded);
  distributionBoardRowOptionsSignal = this.store.selectSignal(BulkEditSelectors.selectDistributionBoardRowOptions);
  modifiedDistributionBoardIdsSignal = this.store.selectSignal(BulkEditSelectors.selectModifiedDistributionBoardIds);
  batchApplyDistributionBoardsErrorSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchApplyDistributionBoardsError
  );
  batchApplyDistributionBoardsResponseSignal = this.store.selectSignal(
    BulkEditSelectors.selectBatchApplyDistributionBoardsResponse
  );

  getBulkDistributionBoards(projectId: string, loadIds?: string[] | null): void {
    this.store.dispatch(BulkEditActions.getBulkDistributionBoards({ projectId, loadIds }));
  }

  batchUpdateDistributionBoards(
    projectId: string,
    distributionBoards: ViewDistributionBoard[],
    patch: ViewDistributionBoardPatch
  ): void {
    this.store.dispatch(BulkEditActions.batchUpdateDistributionBoards({ projectId, distributionBoards, patch }));
  }

  batchApplyDistributionBoards(projectId: string, proposedStates: ViewDistributionBoard[]): void {
    this.store.dispatch(BulkEditActions.batchApplyDistributionBoards({ projectId, proposedStates }));
  }

  updateBulkDistributionBoardRow(
    distributionBoardId: string,
    changes: Partial<DisplayableViewDistributionBoard>
  ): void {
    this.store.dispatch(BulkEditActions.updateBulkDistributionBoardRow({ distributionBoardId, changes }));
  }

  getRowBulkDistributionOptionsWithCurrentState(
    projectId: string,
    distributionBoardId: string,
    stateHash: string,
    currentState: any
  ) {
    this.store.dispatch(
      BulkEditActions.getRowBulkDistributionOptionsWithCurrentState({
        projectId,
        distributionBoardId,
        stateHash,
        currentState,
      })
    );
  }
}
