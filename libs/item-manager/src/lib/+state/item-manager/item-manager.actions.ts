import { createAction, union } from '@ngrx/store';
import { Entity } from './item-manager.reducer';

export const loadManagedItems = createAction (
  '[ItemManager] ManagedItems Load'
)

export const managedItemsLoadSuccess = createAction (
  '[ItemManager] ManagedItems Load Success',
  (payload: Entity[]) => ({payload})
)

export const managedItemsLoadError = createAction (
  '[ItemManager] ManagedItems Load Error',
  (payload: any) => ({payload})
)

const allItemManagerActions = union({
  loadManagedItems,
  managedItemsLoadSuccess,
  managedItemsLoadError
})

export type ItemManagerActionsUnion = typeof allItemManagerActions;