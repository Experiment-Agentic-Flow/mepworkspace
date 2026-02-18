import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TypicalsActions from './typicals.actions';
import { initialState, typicalsReducer } from './typicals.reducer';

describe('Typicals Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = typicalsReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  describe('createTypicalSuccess', () => {
    it('should set isTypicalSuccessfullyCreated to true and isExistingTypical to undefined', () => {
      const action = TypicalsActions.createTypicalSuccess({ response: true });
      const state = typicalsReducer(initialState, action);

      expect(state.isTypicalSuccessfullyCreated).toBe(true);
      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('checkIsExistingTypical', () => {
    it('should set isExistingTypical to undefined', () => {
      const typicalData = { estimateId: '111', name: 'room1' };
      const action = TypicalsActions.checkIsExistingTypical({ typicalData });
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('isExistingTypical', () => {
    it('should set isExistingTypical to true if typical exists', () => {
      const action = TypicalsActions.isExistingTypical({ typicalItemExists: true });
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(true);
    });

    it('should set isExistingTypical to false if typical not exists', () => {
      const action = TypicalsActions.isExistingTypical({ typicalItemExists: false });
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(false);
    });
  });

  describe('TypicalsActions.editTypicalSuccess', () => {
    it('should set isTypicalSuccessfullyUpdated to true', () => {
      const action = TypicalsActions.editTypicalSuccess({ typicalHeaderId: '123456' });
      const state = typicalsReducer(initialState, action);

      expect(state.isTypicalSuccessfullyUpdated).toBe(true);
    });

    it('should set isExistingTypical to undefined', () => {
      const action = TypicalsActions.editTypicalSuccess({ typicalHeaderId: '123456' });
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('TakeoffOrchestratorEvents.editTypicalSuccess', () => {
    it('should set isTypicalSuccessfullyUpdated to true', () => {
      const action = TakeoffOrchestratorEvents.editTypicalSuccess({ typicalHeaderId: '123456' });
      const state = typicalsReducer(initialState, action);

      expect(state.isTypicalSuccessfullyUpdated).toBe(true);
    });

    it('should set isExistingTypical to undefined', () => {
      const action = TakeoffOrchestratorEvents.editTypicalSuccess({ typicalHeaderId: '123456' });
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('resetTypical', () => {
    it('should set isTypicalSuccessfullyCreated to false', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.isTypicalSuccessfullyCreated).toBe(false);
    });

    it('should set isTypicalSuccessfullyUpdated to false', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.isTypicalSuccessfullyUpdated).toBe(false);
    });

    it('should set itemsSuccesfullyAddedToTypical to false', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.itemsSuccesfullyAddedToTypical).toBe(false);
    });

    it('should set typicalDefinition to false', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.typicalDefinition).toBe(undefined);
    });

    it('should set isErrorOnTypical to false', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.isErrorOnTypical).toBe(false);
    });

    it('should set isExistingTypical to undefined', () => {
      const action = TypicalsActions.resetTypical();
      const state = typicalsReducer(initialState, action);

      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('typicalError', () => {
    it('should set isErrorOnTypical to true and isExistingTypical to undefined', () => {
      const action = TypicalsActions.typicalError();
      const state = typicalsReducer(initialState, action);

      expect(state.isErrorOnTypical).toBe(true);
      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  describe('TakeoffOrchestratorEvents.editTypicalFailed', () => {
    it('should set isErrorOnTypical to true and isExistingTypical to undefined', () => {
      const action = TakeoffOrchestratorEvents.editTypicalFailed();
      const state = typicalsReducer(initialState, action);

      expect(state.isErrorOnTypical).toBe(true);
      expect(state.isExistingTypical).toBe(undefined);
    });
  });

  it('should set itemsSuccesfullyAddedToTypical to undefined on addItemsToTypical action', () => {
    const action = TypicalsActions.addItemsToTypical({
      typicalInfo: { typicalHeaderId: '111', typicalDefinitionIds: ['222'] },
    });
    const state = typicalsReducer(initialState, action);

    expect(state.itemsSuccesfullyAddedToTypical).toBe(undefined);
  });

  it('should set itemsSuccesfullyAddedToTypical to true on addItemsToTypicalSuccess action', () => {
    const action = TypicalsActions.addItemsToTypicalSuccess({ typicalHeaderId: '123456' });
    const state = typicalsReducer(initialState, action);

    expect(state.itemsSuccesfullyAddedToTypical).toBe(true);
  });

  describe('getTypicalDefinitionSuccess', () => {
    it('should set typicalResponse and isExistingTypical to undefined', () => {
      const response = {
        items: [] as EstimateLineItem[],
        tags: [] as WbsTagForTypical[],
        typicalHeaderName: 'typicalHeaderName',
        categoryId: 'categoryId',
        categoryName: 'categoryName',
      } as TypicalDefinition;
      const action = TypicalsActions.getTypicalDefinitionSuccess({ response });
      const state = typicalsReducer(initialState, action);

      expect(state.typicalDefinition).toEqual(response);
      expect(state.isExistingTypical).toBe(undefined);
    });
  });
});
