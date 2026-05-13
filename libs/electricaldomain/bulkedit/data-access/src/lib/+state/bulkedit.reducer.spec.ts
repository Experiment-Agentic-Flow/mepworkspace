import { Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEntity, BulkEditLoadRowOptions, DisplayableViewLoad } from './bulkedit.models';
import { BulkEditState, initialBulkEditState, bulkEditReducer } from './bulkedit.reducer';

describe('BulkEdit Reducer', () => {
  const createBulkEditEntity = (id: string, name = ''): BulkEditEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid BulkEdit actions', () => {
    it('loadBulkEditSuccess should return the list of known BulkEdit', () => {
      const bulkEdit = [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-zzz')];
      const action = BulkEditActions.loadBulkEditSuccess({ bulkEdit });

      const result: BulkEditState = bulkEditReducer(initialBulkEditState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = bulkEditReducer(initialBulkEditState, action);

      expect(result).toBe(initialBulkEditState);
    });
  });

  describe('Bulk Loads actions', () => {
    it('getBulkLoads should set bulkLoadsLoaded to false and clear bulkLoadsError', () => {
      // Arrange
      const priorState: BulkEditState = { ...initialBulkEditState, bulkLoadsLoaded: true, bulkLoadsError: 'prior error' };
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.bulkLoadsLoaded).toBe(false);
      expect(result.bulkLoadsError).toBeNull();
    });

    it('getBulkLoadsSuccess should populate bulkLoads and set bulkLoadsLoaded to true', () => {
      // Arrange
      const loads: DisplayableViewLoad[] = [{ id: 'load-1', name: 'Load 1' } as DisplayableViewLoad];
      const action = BulkEditActions.getBulkLoadsSuccess({ loads });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.bulkLoads).toEqual(loads);
      expect(result.bulkLoadsLoaded).toBe(true);
      expect(result.bulkLoadsError).toBeUndefined();
    });

    it('getBulkLoadsFailure should set bulkLoadsLoaded to true and store the error', () => {
      // Arrange
      const action = BulkEditActions.getBulkLoadsFailure({ error: 'fetch failed' });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.bulkLoadsLoaded).toBe(true);
      expect(result.bulkLoadsError).toBe('fetch failed');
    });
  });

  describe('Load row options actions', () => {
    it('getRowLoadOptionsWithCurrentState should set loading=true and preserve existing hash and options', () => {
      // Arrange
      const existingEntry: BulkEditLoadRowOptions = {
        loadId: 'load-1',
        stateHash: 'old-hash',
        options: { disconnection: {} } as any,
        loading: false,
      };
      const priorState: BulkEditState = {
        ...initialBulkEditState,
        loadRowOptions: { 'load-1': existingEntry },
      };
      const action = BulkEditActions.getRowLoadOptionsWithCurrentState({
        projectId: 'proj-1',
        loadId: 'load-1',
        stateHash: 'new-hash',
        currentState: {},
      });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].loading).toBe(true);
      expect(result.loadRowOptions['load-1'].stateHash).toBe('old-hash'); // preserved until success
      expect(result.loadRowOptions['load-1'].options).toEqual(existingEntry.options); // preserved
    });

    it('getRowLoadOptionsWithCurrentStateSuccess should update stateHash and options, loading=false', () => {
      // Arrange
      const options = { disconnection: { disconnectionTime: {} } } as any;
      const action = BulkEditActions.getRowLoadOptionsWithCurrentStateSuccess({
        loadId: 'load-1',
        stateHash: 'hash-xyz',
        options,
      });

      // Act
      const result = bulkEditReducer(initialBulkEditState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].stateHash).toBe('hash-xyz');
      expect(result.loadRowOptions['load-1'].options).toEqual(options);
      expect(result.loadRowOptions['load-1'].loading).toBe(false);
      expect(result.loadRowOptions['load-1'].error).toBeNull();
    });

    it('getRowLoadOptionsWithCurrentStateFailure should set error and loading=false', () => {
      // Arrange
      const priorState: BulkEditState = {
        ...initialBulkEditState,
        loadRowOptions: {
          'load-1': { loadId: 'load-1', stateHash: 'hash-1', options: null, loading: true },
        },
      };
      const action = BulkEditActions.getRowLoadOptionsWithCurrentStateFailure({
        loadId: 'load-1',
        error: 'options error',
      });

      // Act
      const result = bulkEditReducer(priorState, action);

      // Assert
      expect(result.loadRowOptions['load-1'].loading).toBe(false);
      expect(result.loadRowOptions['load-1'].error).toBe('options error');
      expect(result.loadRowOptions['load-1'].stateHash).toBe('hash-1'); // preserved
    });
  });
});
