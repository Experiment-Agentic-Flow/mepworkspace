import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import { initialStatusState, takeoffContextReducer, TakeoffContextState } from './takeoff-context.reducer';

describe('TakeoffContextReducer', () => {
  let state: TakeoffContextState;

  beforeEach(() => {
    state = { ...initialStatusState };
  });

  describe('default', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = takeoffContextReducer(undefined, action);

      expect(result).toEqual(initialStatusState);
    });
  });

  describe('contentLoading', () => {
    it('should set isTwoStageCommit when provided', () => {
      const action = CoreTakeoffAction.contentLoading({
        catalog: 'test',
        itemId: 'item-1',
        isTwoStageCommit: true,
      });

      const result = takeoffContextReducer(state, action);

      expect(result.isTwoStageCommit).toBe(true);
      expect(result.isLinkedMeasureCommitted).toBe(false);
    });

    it('should set isTwoStageCommit to undefined when not provided', () => {
      const action = CoreTakeoffAction.contentLoading({
        catalog: 'test',
        itemId: 'item-1',
      });

      const result = takeoffContextReducer(state, action);

      expect(result.isTwoStageCommit).toBeUndefined();
      expect(result.isLinkedMeasureCommitted).toBe(false);
    });

    it('should reset isLinkedMeasureCommitted to false when content loading', () => {
      state.isLinkedMeasureCommitted = true;

      const action = CoreTakeoffAction.contentLoading({
        catalog: 'test',
        itemId: 'item-1',
        isTwoStageCommit: true,
      });

      const result = takeoffContextReducer(state, action);

      expect(result.isLinkedMeasureCommitted).toBe(false);
    });
  });

  describe('commitTakeoff', () => {
    it('should set isLinkedMeasureCommitted to true', () => {
      const action = CoreTakeoffAction.commitTakeoff();

      const result = takeoffContextReducer(state, action);

      expect(result.isLinkedMeasureCommitted).toBe(true);
    });

    it('should preserve isTwoStageCommit when committing', () => {
      state.isTwoStageCommit = true;

      const action = CoreTakeoffAction.commitTakeoff();

      const result = takeoffContextReducer(state, action);

      expect(result.isTwoStageCommit).toBe(true);
      expect(result.isLinkedMeasureCommitted).toBe(true);
    });
  });

  describe('countCleared', () => {
    it('should set isLinkedMeasureCommitted to false', () => {
      state.isLinkedMeasureCommitted = true;

      const action = TakeoffMeasureAction.countCleared();

      const result = takeoffContextReducer(state, action);

      expect(result.isLinkedMeasureCommitted).toBe(false);
    });
  });

  describe('lengthCleared', () => {
    it('should set isLinkedMeasureCommitted to false', () => {
      state.isLinkedMeasureCommitted = true;

      const action = TakeoffMeasureAction.lengthCleared();

      const result = takeoffContextReducer(state, action);

      expect(result.isLinkedMeasureCommitted).toBe(false);
    });

    it('should preserve isTwoStageCommit when length is cleared', () => {
      state.isTwoStageCommit = true;
      state.isLinkedMeasureCommitted = true;

      const action = TakeoffMeasureAction.lengthCleared();

      const result = takeoffContextReducer(state, action);

      expect(result.isTwoStageCommit).toBe(true);
      expect(result.isLinkedMeasureCommitted).toBe(false);
    });
  });
});
