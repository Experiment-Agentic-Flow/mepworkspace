import { ToastMessageConfig } from "../../models/shared/toast-message-config.model";
import { ResetToastMessageConfig, ShowToastMessage } from "./toast-message.actions";
import { toastMessageInitialState, toastMessageReducer } from "./toast-message.reducer";

describe('ToastMessageReducer', () => {
  beforeEach(() => {});
  it('should return init state', () => {
    const action = {} as any;
    const newState = toastMessageReducer(undefined, action);

    expect(newState).toEqual(toastMessageInitialState);
  });

  it('should set the toastMessageConfig object in state if the ShowToastMessage action is dispatched', () => {
    const initial = toastMessageInitialState;
    const toastMessageConfig = {
      message: 'Test Message',
      delay: 3000,
      type: 'success',
    } as ToastMessageConfig;
    const action = new ShowToastMessage(toastMessageConfig);
    const newState = toastMessageReducer(initial, action);

    expect(newState.toastMessageConfig).toEqual(toastMessageConfig);
  });

  it('should reset the toastMessageConfig object in state to undefined if the ResetToastMessageConfig action is dispatched', () => {
    const initial = {
      ...toastMessageInitialState,
      toastMessageConfig: {
        message: 'Test Message',
        delay: 3000,
        type: 'success',
      } as ToastMessageConfig,
    };
    const action =  new ResetToastMessageConfig();
    const newState = toastMessageReducer(initial, action);

    expect(newState.toastMessageConfig).toBeNull();
  });
});