import { HideModal, ShowModal } from "./shared.actions";
import { sharedInitialState, sharedReducer } from "./shared.reducer";

describe('SharedReducer', () => {
  beforeEach(() => {});
  it('should return init state', () => {
    const action = {} as any;
    const newState = sharedReducer(undefined, action);

    expect(newState).toEqual(sharedInitialState);
  });

  it('should set the showModal value to true in state if the ShowModal action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new ShowModal();
    const newState = sharedReducer(initial, action);

    expect(newState.showModal).toEqual(true);
  });

  it('should set the showModal value to false in state if the HideModal action is dispatched', () => {
    const initial = sharedInitialState;
    const action = new HideModal();
    const newState = sharedReducer(initial, action);

    expect(newState.showModal).toEqual(false);
  });
});