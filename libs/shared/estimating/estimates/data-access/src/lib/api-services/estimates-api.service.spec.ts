import { TestBed } from '@angular/core/testing';
import { EstimatesApiService } from './estimates-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { estimatesQuery } from '../+state/estimates.selectors';

describe('EstimatesApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimatesApiService, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedEstimateId$', () => {
    it('should provide the currently selected estimate id', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedId, 'estimate-id');

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimateId;
      subject.selectedEstimateId$.subscribe((estimateId) => (selectedEstimateId = estimateId));

      expect(selectedEstimateId).toEqual('estimate-id');
    });
  });
});
