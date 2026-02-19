import { ToastMessageConfig } from "../../models/toast-message-config.model";
import { ToastMessageState } from "./toast-message.reducer";
import { toastMessageQuery } from "./toast-message.selector";

describe('ToastMessageSelectors', () => {
  let storeState: {
    toastMessage: ToastMessageState;
  };

  beforeEach(() => {
    storeState = {
      toastMessage: <any>{
        toastMessageConfig: undefined
      }
    };
  });

  describe('getToastMessage()', () => {
    it(`should return toastMessageConfig from store`, () => {
      const toastMessageConfig = {
        message: 'Test Message',
        delay: 3000,
        type: 'success',
      } as ToastMessageConfig;
          
      storeState.toastMessage.toastMessageConfig = toastMessageConfig;
      const result = toastMessageQuery.getToastMessage(storeState);

      expect(result).toEqual(toastMessageConfig);
    });
  });
});