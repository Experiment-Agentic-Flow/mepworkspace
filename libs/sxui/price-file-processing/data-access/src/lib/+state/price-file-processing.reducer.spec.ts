import * as PriceFileProcessingActions from './price-file-processing.actions';
import { PriceFileProcessingState, priceFileProcessingReducer } from './price-file-processing.reducer';
import { Paginated } from '@hcworkspace/sxui/orders/model';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';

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

  describe('load metrics', () => {
    it('should get metrics columns with success and calculate the correct processedItems and processedPercentage', () => {
      const mockMetrics: Paginated<MetricsResponseModel> = {
        items: [
          {
            fileName: 'fileName',
            priceFileId: 'priceFileId',
            priceColumnName: 'priceColumnName',
            distributorId: 'distributorId',
            dateProcessed: '2025-01-04T02:11:02Z',
            status: 'Completed',
            totalErrors: 68,
            totalItems: 100,
            percentageErrors: 169,
            hasPriceAlerts: false,
            id: 'id',
          },
        ],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 100,
      } as Paginated<MetricsResponseModel>;
      const action = PriceFileProcessingActions.getMetricsSuccess({ metrics: mockMetrics });

      const result = priceFileProcessingReducer({ metrics: mockMetrics } as PriceFileProcessingState, action);

      expect(result.metrics).toEqual({
        ...mockMetrics,
        items: [
          {
            ...mockMetrics.items[0],
            processedItems: 32,
            processedPercentage: 32,
          },
        ],
      } as any);
    });

    it('should get metrics columns with success and calculate the correct processedItems and processedPercentage when totalErrors is 0 ', () => {
      const mockMetrics: Paginated<MetricsResponseModel> = {
        items: [
          {
            fileName: 'fileName',
            priceFileId: 'priceFileId',
            priceColumnName: 'priceColumnName',
            distributorId: 'distributorId',
            dateProcessed: '2025-01-04T02:11:02Z',
            status: 'Completed',
            totalErrors: 0,
            totalItems: 100,
            percentageErrors: 169,
            hasPriceAlerts: false,
            id: 'id',
          },
        ],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 100,
      } as Paginated<MetricsResponseModel>;
      const action = PriceFileProcessingActions.getMetricsSuccess({ metrics: mockMetrics });

      const result = priceFileProcessingReducer({ metrics: mockMetrics } as PriceFileProcessingState, action);

      expect(result.metrics).toEqual({
        ...mockMetrics,
        items: [
          {
            ...mockMetrics.items[0],
            processedItems: 100,
            processedPercentage: 100,
          },
        ],
      } as any);
    });
  });
});
