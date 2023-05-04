import { PriceFileProcessingPartialState, initialPriceFileProcessingState } from './price-file-processing.reducer';
import * as PriceFileProcessingSelectors from './price-file-processing.selectors';

describe('PriceFileProcessing Selectors', () => {
  let state: PriceFileProcessingPartialState;

  describe('isPriceFileUploadPopupVisible', () => {
    it('should return upload popup visible flag', () => {
      state = {
        priceFileProcessing: {
          ...initialPriceFileProcessingState,
          priceFileUploadPopupVisible: true,
        },
      };
      const result = PriceFileProcessingSelectors.isPriceFileUploadPopupVisible(state);
      expect(result).toEqual(true);
    });
  });
});
