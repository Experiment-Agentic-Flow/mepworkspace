import * as PriceFileProcessingActions from './price-file-processing.actions';
import { PriceFileProcessingState, priceFileProcessingReducer } from './price-file-processing.reducer';

describe('PriceFileProcessing Reducer', () => {
  const mockRequest1 = {
    flag: true,
  };

  const mockRequest2 = {
    flag: false,
  };

  describe('price file upload popup', () => {
    it('should open price file upload popup', () => {
      const action = PriceFileProcessingActions.openPriceFileUploadPopUp({ priceFileUploadPopupRequest: mockRequest1 });

      const result = priceFileProcessingReducer(
        { priceFileUploadPopupVisible: true } as PriceFileProcessingState,
        action
      );

      expect(result.priceFileUploadPopupVisible).toBeTruthy();
    });

    it('should close price file upload popup', () => {
      const action = PriceFileProcessingActions.closePriceFileUploadPopUp({
        priceFileUploadPopupRequest: mockRequest2,
      });

      const result = priceFileProcessingReducer(
        { priceFileUploadPopupVisible: false } as PriceFileProcessingState,
        action
      );

      expect(result.priceFileUploadPopupVisible).toBeFalsy();
    });
  });
});
