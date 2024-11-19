import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { initialState, ReportsPartialState } from './reports.reducer';
import { ReportsFacade } from './reports.facade';
import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { ReportsActions } from './reports.actions';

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

    store.setState({
      reports: {
        reportConfiguration: {
          id: '123',
          embedUrl: 'testUrl',
          embedToken: { tokenId: 'testTokenId' },
        } as ReportConfiguration,
        quotationId: 'quotaionId',
        closeoutFinalPrice: 10,
      },
    });
  });

  it('should be created', () => {
    facade = TestBed.inject(ReportsFacade);
    expect(facade).toBeTruthy();
  });

  it('should dispatch Create Quotation Report action', () => {
    facade = TestBed.inject(ReportsFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.createQuotationReport('estimateId', 'userEstimateId', 'estimateName', 10, '$');

    expect(spy).toHaveBeenCalledWith({
      type: '[Reports] Create Quotation Report',
      estimateId: 'estimateId',
      userEstimateId: 'userEstimateId',
      estimateName: 'estimateName',
      projectTotal: 10,
      currency: '$',
    });
  });

  it('should dispatch Reset Report Configuration action', () => {
    facade = TestBed.inject(ReportsFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.resetReportConfiguration();

    expect(spy).toHaveBeenCalledWith({
      type: '[Reports] Reset Report Configuration',
    });
  });

  it('should select reportConfiguration', (done) => {
    facade = TestBed.inject(ReportsFacade);

    let result;
    facade.reportConfiguration$.subscribe((response) => {
      result = response;
      done();
    });

    expect(result).toEqual({
      id: '123',
      embedUrl: 'testUrl',
      embedToken: { tokenId: 'testTokenId' },
    });
  });

  it('should select quotationId', (done) => {
    facade = TestBed.inject(ReportsFacade);

    let result;
    facade.quotationId$.subscribe((response) => {
      result = response;
      done();
    });

    expect(result).toEqual('quotaionId');
  });

  it('should select reportId', (done) => {
    facade = TestBed.inject(ReportsFacade);

    let result;
    facade.reportId$.subscribe((response) => {
      result = response;
      done();
    });

    expect(result).toEqual('123');
  });

  it('should catch refreshTokenSuccess action', (done) => {
    facade = TestBed.inject(ReportsFacade);
    const props = { embedToken: { tokenId: 'testTokenId', token: 'token', expiration: 'testExpiration' } };

    let emits = [];
    facade.refreshTokenSuccess$.subscribe((response) => {
      emits.push(response);
      done();
    });

    actions$.next(ReportsActions.refreshTokenSuccess(props));

    expect(emits[0]).toEqual(ReportsActions.refreshTokenSuccess(props));
  });

  it('should select embedToken', (done) => {
    facade = TestBed.inject(ReportsFacade);

    let result;
    facade.embedToken$.subscribe((response) => {
      result = response;
      done();
    });

    expect(result).toEqual({ tokenId: 'testTokenId' });
  });

  it('should catch createQuotationReportFailure action', () => {
    facade = TestBed.inject(ReportsFacade);

    const emits = [];
    facade.createQuotationReportFailure$.subscribe((response) => {
      emits.push(response);     
    });

    actions$.next(ReportsActions.createQuotationReportFailure({ error: 'error' }));

    expect(emits[0]).toEqual(ReportsActions.createQuotationReportFailure({ error: 'error' }));
  });

  it('should select closeoutFinalPrice', (done) => {
    facade = TestBed.inject(ReportsFacade);

    let result;
    facade.closeoutFinalPrice$.subscribe((response) => {
      result = response;
      done();
    });

    expect(result).toEqual(10);
  });

  it('should dispatch Set Closeout Final Price action', () => {
    facade = TestBed.inject(ReportsFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.setCloseoutFinalPrice(10);

    expect(spy).toHaveBeenCalledWith({
      type: '[Reports] Set Closeout Final Price',
      closeoutFinalPrice: 10,
    });
  });
});
