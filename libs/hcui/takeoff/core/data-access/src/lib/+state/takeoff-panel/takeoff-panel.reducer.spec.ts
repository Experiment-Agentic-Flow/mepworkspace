import { cloneDeep } from 'lodash';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import { TakeoffPanelState, initialPanelState, takeoffPanelReducer } from './takeoff-panel.reducer';

describe('TakeoffPanelReducer', () => {
  let state: TakeoffPanelState;

  beforeEach(() => {
    state = cloneDeep(initialPanelState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffPanelReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should reset the panel state', () => {
      state.isTakeoffPanelBusy = true;
      state.isTakeoffPanelOpen = true;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.panelCancelled());

      expect(result.isTakeoffPanelBusy).toEqual(false);
      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should reset the panel state', () => {
      state.isTakeoffPanelBusy = true;
      state.isTakeoffPanelOpen = true;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.panelClosed());

      expect(result.isTakeoffPanelBusy).toEqual(false);
      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('takeoffPanelCommitted', () => {
    it('should busy the panel', () => {
      state.isTakeoffPanelBusy = false;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.requestLinkedMeasureCommit());

      expect(result.isTakeoffPanelBusy).toEqual(true);
    });
  });

  describe('takeoffPanelCommitted', () => {
    it('should set isTakeoffPanelBusy to true', () => {
      const result = takeoffPanelReducer(state, TakeoffPanelAction.takeoffPanelCommitted());
      expect(result.isTakeoffPanelBusy).toEqual(true);
    });
  });

  describe('takeoffContentLoading', () => {
    it('should open the panel and show as busy', () => {
      const result = takeoffPanelReducer(state, CoreTakeoffAction.contentLoading({} as any));

      expect(result.isTakeoffPanelBusy).toEqual(true);
      expect(result.isTakeoffPanelOpen).toEqual(true);
      expect(result.contentLoadFailed).toEqual(false);
    });
  });

  describe('assemblyLoadingForEdit reducer', () => {
    it('should show the edit assembly panel', () => {
      const selectedContent = { id: 'test-id' };
      const result = takeoffPanelReducer(state, CoreTakeoffAction.contentLoadingForEdit(selectedContent));

      expect(result.isTakeoffPanelBusy).toEqual(false);
      expect(result.isTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('takeoffCommitFailure', () => {
    it('should unbusy the panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffCommitFailure());

      expect(result.isTakeoffPanelBusy).toEqual(false);
    });

    it('should keep the panel open', () => {
      state.isTakeoffPanelOpen = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffCommitFailure());

      expect(result.isTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('takeoffEditFailure', () => {
    it('should unbusy the panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffEditFailure());

      expect(result.isTakeoffPanelBusy).toEqual(false);
    });

    it('should keep the panel open', () => {
      state.isTakeoffPanelOpen = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffEditFailure());

      expect(result.isTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should busy the panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.detailsLoaded({} as any));

      expect(result.isTakeoffPanelBusy).toEqual(false);
    });
  });

  describe('takeoffContentLoadingFailure', () => {
    it('should set isTakeoffPanelBusy to false', () => {
      state.isTakeoffPanelBusy = true;
      const testState = Object.freeze({ ...state });

      const takeoffContentLoadingFailureAction = CoreTakeoffAction.contentLoadingFailure({ error: 'error' });
      const newState = takeoffPanelReducer(testState, takeoffContentLoadingFailureAction);

      expect(newState.isTakeoffPanelBusy).toEqual(false);
    });

    it('should set isTakeoffPanelOpen to true', () => {
      state.isTakeoffPanelOpen = false;
      const testState = Object.freeze({ ...state });

      const takeoffContentLoadingFailureAction = CoreTakeoffAction.contentLoadingFailure({ error: 'error' });
      const newState = takeoffPanelReducer(testState, takeoffContentLoadingFailureAction);

      expect(newState.isTakeoffPanelOpen).toEqual(true);
    });

    it('should set contentLoadFailed to true', () => {
      state.contentLoadFailed = false;
      const testState = Object.freeze({ ...state });

      const takeoffContentLoadingFailureAction = CoreTakeoffAction.contentLoadingFailure({ error: 'error' });
      const newState = takeoffPanelReducer(testState, takeoffContentLoadingFailureAction);

      expect(newState.contentLoadFailed).toEqual(true);
    });
  });
});
