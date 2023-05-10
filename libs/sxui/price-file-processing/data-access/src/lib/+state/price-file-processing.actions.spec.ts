import * as PriceFileProcessingActions from './price-file-processing.actions';

describe('Price File Processing Actions', () => {
  it('should return open price file upload popup action', () => {
    expect(PriceFileProcessingActions.openPriceFileUploadPopUp.type).toEqual(
      '[PriceFileProcessing/API] Open Price File Upload Popup'
    );
  });

  it('should return close price file upload popup action', () => {
    expect(PriceFileProcessingActions.closePriceFileUploadPopUp.type).toEqual(
      '[PriceFileProcessing/API] Close Price File Upload Popup'
    );
  });
});
