import { PriceFileProcessingPartialState, initialPriceFileProcessingState } from './price-file-processing.reducer';
import * as PriceFileProcessingSelectors from './price-file-processing.selectors';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('PriceFileProcessing Selectors', () => {
  let state: PriceFileProcessingPartialState;
  let mockMetrics: Paginated<MetricsResponseModel> = {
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

  describe('getMetricsList', () => {
    it('should return metrics columns', () => {
      state = {
        priceFileProcessing: {
          ...initialPriceFileProcessingState,
          metrics: mockMetrics,
        },
      };
      const result = PriceFileProcessingSelectors.getMetricsList(state);
      expect(result).toEqual(mockMetrics);
    });
  });
});
