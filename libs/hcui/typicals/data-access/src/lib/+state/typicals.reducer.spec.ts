import { initialState, typicalsReducer } from './typicals.reducer';
import * as TypicalsActions from './typicals.actions';

describe('Typicals Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = typicalsReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set isTypicalSuccessfullyCreated to true and isExistingTypical to undefined on createTypicalSuccess action', () => {
    const action = TypicalsActions.createTypicalSuccess({ response: true });
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyCreated).toBe(true);
    expect(state.isExistingTypical).toBe(undefined);
  });

  it('should set isExistingTypical to undefined on checkIsExistingTypical action', () => {
    const typicalData = { estimateId: '111', name: 'room1' };
    const action = TypicalsActions.checkIsExistingTypical({ typicalData });
    const state = typicalsReducer(initialState, action);

    expect(state.isExistingTypical).toBe(undefined);
  });

  it('should set isExistingTypical to true on isExistingTypical action if typical exists', () => {
    const action = TypicalsActions.isExistingTypical({ typicalItemExists: true });
    const state = typicalsReducer(initialState, action);

    expect(state.isExistingTypical).toBe(true);
  });

  it('should set isExistingTypical to false on isExistingTypical action if typical not exists', () => {
    const action = TypicalsActions.isExistingTypical({ typicalItemExists: false });
    const state = typicalsReducer(initialState, action);

    expect(state.isExistingTypical).toBe(false);
  });

  it('should set isTypicalSuccessfullyUpdated to true on editTypicalSuccess action', () => {
    const action = TypicalsActions.editTypicalSuccess({ response: true });
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyUpdated).toBe(true);
  });

  it('should set isTypicalSuccessfullyCreated to false on resetTypicalCreated action', () => {
    const action = TypicalsActions.resetTypicalCreated();
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyCreated).toBe(false);
  });

  it('should set isTypicalSuccessfullyUpdated to false on resetTypicalCreated action', () => {
    const action = TypicalsActions.resetTypicalCreated();
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyUpdated).toBe(false);
  });

  it('should set isErrorOnTypical to false on resetTypicalCreated action', () => {
    const action = TypicalsActions.resetTypicalCreated();
    const state = typicalsReducer(initialState, action);

    expect(state.isErrorOnTypical).toBe(false);
  });

  it('should set isErrorOnTypical to true on typicalError action', () => {
    const action = TypicalsActions.typicalError();
    const state = typicalsReducer(initialState, action);

    expect(state.isErrorOnTypical).toBe(true);
  });

  it('should set itemsSuccesfullyAddedToTypical to undefined on addItemsToTypical action', () => {
    const action = TypicalsActions.addItemsToTypical({ typicalInfo: { typicalHeaderId: '111', typicalDefinitionIds: ['222'] } });
    const state = typicalsReducer(initialState, action);

    expect(state.itemsSuccesfullyAddedToTypical).toBe(undefined);
  });

  it('should set itemsSuccesfullyAddedToTypical to true on addItemsToTypicalSuccess action', () => {
    const action = TypicalsActions.addItemsToTypicalSuccess({ response: true } );
    const state = typicalsReducer(initialState, action);

    expect(state.itemsSuccesfullyAddedToTypical).toBe(true);
  });
});
