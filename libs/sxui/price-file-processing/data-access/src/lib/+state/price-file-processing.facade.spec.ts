import { TestBed } from '@angular/core/testing';
import { PriceFileProcessingFacade } from './price-file-processing.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { Store } from '@ngrx/store';
import * as PriceFileProcessingActions from './price-file-processing.actions';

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

  describe('getMetricsList$', () => {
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
