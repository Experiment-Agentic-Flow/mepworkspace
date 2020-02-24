import { ItemManagerState, Entity, initialState, itemManagerReducer } from './item-manager.reducer';
import * as ItemManagerActions from './item-manager.actions';

describe('Item Manager Reducer', () => {

  let createManagedItems;

  beforeEach(() => {
    createManagedItems = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('Managed Items', () => {

    describe('managedItemsLoadSuccess', () => {
      it('should update the managed items to be a new list using the payload as the source', () => {
        const initialState: ItemManagerState = <any>{};
        const payload = [{id: "abc-123", name: "name-abc-123"}];
        const action = ItemManagerActions.managedItemsLoadSuccess(payload);
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        expect(newState.managedItems).not.toBe(payload);
        expect(newState.managedItems).toEqual([{id: "abc-123", name: "name-abc-123"}]);
        expect(newState.managedItemsLoaded).toBe(true);
      });
    })

  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = itemManagerReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
