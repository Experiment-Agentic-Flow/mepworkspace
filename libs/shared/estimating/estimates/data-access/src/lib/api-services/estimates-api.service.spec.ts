import { TestBed } from '@angular/core/testing';
import { EstimatesApiService } from './estimates-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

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

  describe('selectedEstimate$', () => {
    it('should provide the currently selected estimate', () => {
      const storeMock = TestBed.inject(MockStore);
      const selectedEstimateExpected =
        {
          id: 'PRODUCT-AAA',
          name: 'name',
        } as Estimate;

      storeMock.overrideSelector(estimatesQuery.getSelectedEstimate,
        selectedEstimateExpected);

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimate;
      subject.selectedEstimate$.subscribe((estimate) => (selectedEstimate = estimate));

      expect(selectedEstimate).toEqual(selectedEstimateExpected);
    });
  });

  describe('selectedSubJob$', () => {
    it('should provide the currently selected sub job', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedSubJob, {id: 'sub-job-id', name: 'sub-job-name'});

      const subject = TestBed.inject(EstimatesApiService);
      const emits = [];
      subject.selectedSubJob$.subscribe((estimateId) => emits.push(estimateId));

      expect(emits[0]).toEqual({id: 'sub-job-id', name: 'sub-job-name'});
    });
  });

});
