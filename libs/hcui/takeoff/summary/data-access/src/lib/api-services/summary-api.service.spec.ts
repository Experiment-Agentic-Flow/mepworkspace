import { TestBed } from '@angular/core/testing';
import { SummaryApiService } from './summary-api.service';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

describe('SummaryApiService', () => {
  let service: SummaryApiService;
  let mockEstimateLineItemSummaryService: any;

  beforeEach(() => {
    mockEstimateLineItemSummaryService = MockService(EstimateLineItemSummaryService, {
      getSummary: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        SummaryApiService,
        { provide: EstimateLineItemSummaryService, useValue: mockEstimateLineItemSummaryService },
      ],
    });

    service = TestBed.inject(SummaryApiService);
  });

  describe('getSummary', () => {
    it('should call the EstimateLineItemSummaryService.getSummary method with the provided estimateId', () => {
      // Arrange
      const estimateId = 'test-estimate-id';
      const mockSummaryData = { items: [] };
      jest.spyOn(mockEstimateLineItemSummaryService, 'getSummary').mockReturnValue(of(mockSummaryData));

      // Act
      let result: any;
      service.getSummary(estimateId).subscribe((data) => {
        result = data;
      });

      // Assert
      expect(mockEstimateLineItemSummaryService.getSummary).toHaveBeenCalledWith(estimateId);
      expect(result).toEqual(mockSummaryData);
    });
  });
});
