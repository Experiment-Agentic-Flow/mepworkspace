import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { initialState, ReportsPartialState } from './reports.reducer';
import { ReportsFacade } from './reports.facade';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';

describe('ReportsFacade', () => {
  let facade: ReportsFacade;
  let store: MockStore<ReportsPartialState>;
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ReportsFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ReportsPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(ReportsFacade);
    expect(facade).toBeTruthy();
  });

  it('should dispatch Create Quotation Report action', () => {
    facade = TestBed.inject(ReportsFacade);
    const spy = jest.spyOn(store, 'dispatch');
    facade.createQuotationReport('estimateId','userEstimateId', 'estimateName');
    expect(spy).toHaveBeenCalledWith({
      type: '[Reports] Create Quotation Report',
      estimateId: 'estimateId',
      userEstimateId: 'userEstimateId',
      estimateName: 'estimateName',
    });
  });

  it('should select configResponse', (done) => {
    store.setState({
      reports: {
        configResponse: {
          id: '123',
        } as ConfigResponse,
        quotationId: 'quotaionId',
      },
    });
    facade = TestBed.inject(ReportsFacade);
    let result;
    facade.configResponse$.subscribe((response) => {
      result = response;
      done();
    });
    expect(result).toEqual({
      id: '123',
    });
  });

  it('should select quotationId', (done) => {
    store.setState({
      reports: {
        configResponse: {
          id: '123',
        } as ConfigResponse,
        quotationId: 'quotaionId',
      },
    });
    facade = TestBed.inject(ReportsFacade);
    let result;
    facade.quotationId$.subscribe((response) => {
      result = response;
      done();
    });
    expect(result).toEqual('quotaionId');
  });
});
