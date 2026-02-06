import * as ToastMessageActions from "./toast-message.actions";

describe('Toast Message Actions', () => {
  it('should return show toast message action', () => {
    const action = new ToastMessageActions.ShowToastMessage(undefined);
    expect(action.type).toEqual('[Toast Message] Show Message');
  });
});