import { HideSpinner, ShowSpinner } from './spinner.actions';
import { spinnerInitialState, spinnerReducer, SpinnerState } from './spinner.reducer';

describe('SpinnerReducer', () => {
  beforeEach(() => {});
  it('should return init state', () => {
    const action = {} as any;
    const newState = spinnerReducer(undefined, action);

    expect(newState).toEqual(spinnerInitialState);
  });

  it('should set the showSpinner value to true in state if the ShowSpinner action is dispatched', () => {
    const initial = spinnerInitialState;
    const action = new ShowSpinner();
    const newState = spinnerReducer(initial, action);

    expect(newState.showSpinner).toEqual(true);
  });

  it('should set the showSpinner value to false in state if the HideSpinner action is dispatched', () => {
    const initial = spinnerInitialState;
    const action = new HideSpinner();
    const newState = spinnerReducer(initial, action);

    expect(newState.showSpinner).toEqual(false);
  });
});
