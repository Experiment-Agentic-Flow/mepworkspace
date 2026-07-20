import { TestBed } from '@angular/core/testing';
import { PriceFileProcessingFacade } from './price-file-processing.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MetricsResponseModel, PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { Store } from '@ngrx/store';
import * as PriceFileProcessingActions from './price-file-processing.actions';
import { EMPTY, of } from 'rxjs';
import * as PriceFileProcessingSelectors from './price-file-processing.selectors';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('PriceFileProcessingFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PriceFileProcessingFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('price file upload popup: ', () => {
    it('should dispatch an action to open price file upload popup', () => {
      const priceFileUploadPopupRequest = <PriceFileUploadPopupRequest>{
        flag: true,
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(PriceFileProcessingFacade);
      subject.openPriceFileUploadPopUp(priceFileUploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        PriceFileProcessingActions.openPriceFileUploadPopUp({
          priceFileUploadPopupRequest,
        })
      );
    });

    it('should dispatch an action to close price file upload popup', () => {
      const priceFileUploadPopupRequest = <PriceFileUploadPopupRequest>{
        flag: true,
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(PriceFileProcessingFacade);
      subject.closePriceFileUploadPopUp(priceFileUploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        PriceFileProcessingActions.closePriceFileUploadPopUp({
          priceFileUploadPopupRequest,
        })
      );
    });
  });

  describe('get metrics list', () => {
    it('should return metrics', () => {
      const mockMetrics = {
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
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === PriceFileProcessingSelectors.getMetricsList) {
          return of(mockMetrics);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(PriceFileProcessingFacade);
      const emits = [];
      subject.getMetricsList$.subscribe((metrics) => emits.push(metrics));

      expect(emits[0]).toEqual(mockMetrics);
    });

    it('should dispatch an action to get metrics', () => {
      const props = { pageNumber: 1, pageSize: 100 };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(PriceFileProcessingFacade);
      subject.getMetrics(props.pageNumber, props.pageSize);

      expect(storeMock.dispatch).toHaveBeenCalledWith(PriceFileProcessingActions.getMetrics(props));
    });
  });
});
