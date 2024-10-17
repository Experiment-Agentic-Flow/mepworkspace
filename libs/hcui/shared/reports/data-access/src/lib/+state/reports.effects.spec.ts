import { ReportsActions } from './reports.actions';
import { cold, hot } from 'jasmine-marbles';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
import { HttpErrorResponse } from '@angular/common/http';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReportsEffects } from './reports.effects';
import { ReportsService } from '../services/reports.service';
import { TestBed } from '@angular/core/testing';

describe('ReportsEffects', () => {
  let actions$: Observable<any>;
  let effects: ReportsEffects;
  let reportService: ReportsService;

  beforeEach(() => {
    reportService = MockService(ReportsService);

    TestBed.configureTestingModule({
      providers: [
        ReportsEffects,
        provideMockActions(() => actions$),
        { provide: ReportsService, useValue: reportService },
      ],
    });

    effects = TestBed.inject(ReportsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('getQuotationEmbedConfig$', () => {
    it('should return Get Quotation Embed Config Success action', () => {
      const mockServiceResponse: ConfigResponse = {
        id: '123',
        embedUrl: 'testUrl',
        embedToken: 'testToken',
      };
      const reportServiceResponse = cold('a', { a: mockServiceResponse });
      const getQuotationEmbedConfigSpy = jest
        .spyOn(reportService, 'getQuotationEmbedConfig')
        .mockReturnValue(reportServiceResponse);
      actions$ = hot('-a', { a: { type: '[Reports] Create Quotation Report Success' } });

      expect(effects.getQuotationEmbedConfig$).toBeObservable(
        hot('-a', { a: { type: '[Reports] Get Quotation Embed Config Success', configResponse: mockServiceResponse } })
      );
      expect(getQuotationEmbedConfigSpy).toHaveBeenCalled();
    });

    it('should return Get Quotation Embed Config Failure action', () => {
      const mockError = new HttpErrorResponse({ status: 500 });
      const reportServiceResponse = cold('#', {}, mockError);
      const getQuotationEmbedConfigSpy = jest
        .spyOn(reportService, 'getQuotationEmbedConfig')
        .mockReturnValue(reportServiceResponse);
      actions$ = hot('-a', { a: { type: '[Reports] Create Quotation Report Success' } });

      expect(effects.getQuotationEmbedConfig$).toBeObservable(
        hot('-a', { a: { type: '[Reports] Get Quotation Embed Config Failure', error: mockError } })
      );
      expect(getQuotationEmbedConfigSpy).toHaveBeenCalled();
    });
  });

  describe('createQuotationReport$', () => {
    it('should dispatch createQuotationReportSuccess when createReport is successful', () => {
      const action = ReportsActions.createQuotationReport({
        estimateId: '123',
        userEstimateId: 'userEstimateId',
        estimateName: 'test',
      });
      const output = ReportsActions.createQuotationReportSuccess({ quotationId: 'quotationId' });
      actions$ = of(action);
      const createReportSpy = jest.spyOn(reportService, 'createReport').mockReturnValue(of('quotationId'));
      let resultValue;
      effects.createQuotationReport$.subscribe((result) => {
        resultValue = result;
      });
      expect(resultValue).toEqual(output);
      expect(createReportSpy).toHaveBeenCalledWith('123','userEstimateId','test');
    });

    it('should dispatch createQuotationReportFailure when createReport fails', () => {
      const action = ReportsActions.createQuotationReport({
        estimateId: '123',
        userEstimateId: 'userEstimateId',
        estimateName: 'test',
      });
      const output = ReportsActions.createQuotationReportFailure({ error: new Error('error') });

      actions$ = of(action);
      const createReportSpy = jest.spyOn(reportService, 'createReport').mockReturnValue(throwError(new Error('error')));
      let resultValue;
      effects.createQuotationReport$.subscribe((result) => {
        resultValue = result;
      });
      expect(resultValue).toEqual(output);
      expect(createReportSpy).toHaveBeenCalledWith('123', 'userEstimateId','test');
    });
  });
});
