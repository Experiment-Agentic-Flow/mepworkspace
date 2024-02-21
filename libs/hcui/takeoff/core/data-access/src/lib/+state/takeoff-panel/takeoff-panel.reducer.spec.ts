import cloneDeep from 'lodash/cloneDeep';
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
      state.isInEditMode  = true;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.panelCancelled());

      expect(result.isTakeoffPanelBusy).toBeFalse();
      expect(result.isTakeoffPanelOpen).toBeFalse();
      expect(result.isInEditMode ).toBeFalse();
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should reset the panel state', () => {
      state.isTakeoffPanelBusy = true;
      state.isTakeoffPanelOpen = true;
      state.isInEditMode  = true;
      state.isInLinkingMode  = true;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.panelClosed());

      expect(result.isTakeoffPanelBusy).toBeFalse();
      expect(result.isTakeoffPanelOpen).toBeFalse();
      expect(result.isInEditMode ).toBeFalse();
      expect(result.isInLinkingMode ).toBeFalse();
    });
  });

  describe('takeoffPanelCommitted', () => {
    it('should busy the panel', () => {
      state.isTakeoffPanelBusy = false;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.panelCommitted());

      expect(result.isTakeoffPanelBusy).toBeTrue();
    });
  });

  describe('takeoffContentLoading', () => {
    it('should open the panel and show as busy', () => {
      const result = takeoffPanelReducer(state, CoreTakeoffAction.contentLoading({} as any));

      expect(result.isTakeoffPanelBusy).toBeTrue();
      expect(result.isTakeoffPanelOpen).toBeTrue();
      expect(result.isInEditMode ).toBeFalse();
      expect(result.isInLinkingMode ).toBeFalse();
    });
  });

  describe('contentLoadingForLinking', () => {
    it('should open the panel and show as busy and set inLinkingMode to true', () => {
      const result = takeoffPanelReducer(state, CoreTakeoffAction.contentLoadingForLinking({} as any));

      expect(result.isTakeoffPanelBusy).toBeTrue();
      expect(result.isTakeoffPanelOpen).toBeTrue();
      expect(result.isInEditMode ).toBeFalse();
      expect(result.isInLinkingMode ).toBeTrue();
    });
  });


  describe('assemblyLoadingForEdit reducer', () => {
    it('should show the edit assembly panel', () => {
      const selectedContent = { id: 'test-id' };
      const result = takeoffPanelReducer(state, CoreTakeoffAction.contentLoadingForEdit(selectedContent));

      expect(result.isTakeoffPanelBusy).toBeFalse();
      expect(result.isTakeoffPanelOpen).toBeTrue();
      expect(result.isInEditMode ).toBeTrue();
      expect(result.isInLinkingMode ).toBeFalse();
    });
  });

  describe('takeoffCommitFailure', () => {
    it('should unbusy the panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffCommitFailure());

      expect(result.isTakeoffPanelBusy).toBeFalse();
    });

    it('should keep the panel open', () => {
      state.isTakeoffPanelOpen = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.takeoffCommitFailure());

      expect(result.isTakeoffPanelOpen).toBeTrue();
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should busy the panel', () => {
      state.isTakeoffPanelBusy = true;
      const result = takeoffPanelReducer(state, CoreTakeoffAction.detailsLoaded({} as any));

      expect(result.isTakeoffPanelBusy).toBeFalse();
    });
  });

  describe('takeoffContentLoadingFailure', () => {
    it('should set isTakeoffPanelBusy to false', () => {
      state.isTakeoffPanelBusy = true;
      const testState = Object.freeze({ ...state });

      const takeoffContentLoadingFailureAction = CoreTakeoffAction.contentLoadingFailure({ error: 'error' });
      const newState = takeoffPanelReducer(testState, takeoffContentLoadingFailureAction);

      expect(newState).toEqual({ ...testState, isTakeoffPanelBusy: false, isTakeoffPanelOpen: false });
    });

    it('should set isTakeoffPanelOpen to false', () => {
      state.isTakeoffPanelOpen = true;
      const testState = Object.freeze({ ...state });

      const takeoffContentLoadingFailureAction = CoreTakeoffAction.contentLoadingFailure({ error: 'error' });
      const newState = takeoffPanelReducer(testState, takeoffContentLoadingFailureAction);

      expect(newState).toEqual({ ...testState, isTakeoffPanelOpen: false, isTakeoffPanelBusy: false });
    });
  });
});
