import { InfoModal } from "../models/info-modal.model";
import { OnCancel, OnSubmit, ResetModal, ShowModal } from "./shared.actions";
import { sharedInitialState, sharedReducer } from "./shared.reducer";

describe('SharedReducer', () => {
  let infoModal = {
    id: 'test-id',
    primaryBtnText: 'Test Primary',
    secondaryBtnText: 'Test Secondary',
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    width: '500',
    useEvents: true
  } as InfoModal;
    
  beforeEach(() => {});
  it('should return init state', () => {
    const action = {} as any;
    const newState = sharedReducer(undefined, action);

    expect(newState).toEqual(sharedInitialState);
  });

  it('should set the infoModal value to the right object in state if the ShowModal action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new ShowModal(infoModal);
    const newState = sharedReducer(initial, action);

    expect(newState.infoModal).toEqual(infoModal);
  });

  it('should set the infoModal value to undefined in state if the OnSubmit action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new OnSubmit();
    const newState = sharedReducer(initial, action);

    expect(newState.infoModal).toEqual(undefined);
  });

  it('should set the infoModal value to undefined in state if the OnCancel action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new OnCancel();
    const newState = sharedReducer(initial, action);

    expect(newState.infoModal).toEqual(undefined);
  });

  it('should set the infoModal value to undefined in state if the ResetModal action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new ResetModal();
    const newState = sharedReducer(initial, action);

    expect(newState.infoModal).toEqual(undefined);
  });
});