import { ReportsActions } from './reports.actions';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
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
    it('should dispatch getQuotationEmbedConfigSuccess when getQuotationEmbedConfig is successful', (done) => {
      const action = ReportsActions.createQuotationReportSuccess({ quotationId: '123' });
      const output = ReportsActions.getQuotationEmbedConfigSuccess({ configResponse: { id: '456' } as ConfigResponse });

      actions$ = of(action);

      jest.spyOn(reportService, 'getQuotationEmbedConfig').mockReturnValue(of({ id: '456' } as ConfigResponse));

      effects.getQuotationEmbedConfig$.subscribe((result) => {
        expect(result).toEqual(output);
         done();
      });
    });

    it('should dispatch getQuotationEmbedConfigFailure when getQuotationEmbedConfig fails', (done) => {
      const action = ReportsActions.createQuotationReportSuccess({ quotationId: '123' });
      const output = ReportsActions.getQuotationEmbedConfigFailure({ error: new Error('error') });

      actions$ = of(action);

      jest.spyOn(reportService, 'getQuotationEmbedConfig').mockReturnValue(throwError(new Error('error')));
      effects.getQuotationEmbedConfig$.subscribe((result) => {
        expect(result).toEqual(output);
         done();
      });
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
      expect(createReportSpy).toHaveBeenCalledWith('123', 'userEstimateId', 'test');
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
      expect(createReportSpy).toHaveBeenCalledWith('123', 'userEstimateId', 'test');
    });
  });
});
