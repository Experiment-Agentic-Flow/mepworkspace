import { TestBed } from '@angular/core/testing';
import { EmbedToken, ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of, throwError } from 'rxjs';
import { ReportsService } from '../services/reports.service';
import { ReportsActions } from './reports.actions';
import { ReportsEffects } from './reports.effects';
import { ReportsFacade } from './reports.facade';

describe('ReportsEffects', () => {
  let actions$: Observable<any>;
  let effects: ReportsEffects;
  let reportsService: ReportsService;
  let reportsFacade: ReportsFacade;
  let toastService: MepToastService;
  let translocoService: TranslocoService;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    reportsService = MockService(ReportsService, {
      refreshToken(reportId: string) {
        return EMPTY;
      },
    });
    reportsFacade = MockService(ReportsFacade);
    reportsFacade.reportId$ = new BehaviorSubject<string>('');
    reportsFacade.embedToken$ = new BehaviorSubject<EmbedToken>(null);

    toastService = MockService(MepToastService);
    translocoService = MockService(TranslocoService, { translate: jest.fn() });

    TestBed.configureTestingModule({
      providers: [
        ReportsEffects,
        provideMockActions(() => actions$),
        { provide: ReportsService, useValue: reportsService },
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: MepToastService, useValue: toastService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });

    effects = TestBed.inject(ReportsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('getReportEmbedConfig$', () => {
    beforeEach(() => {
      consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it('should dispatch getReportEmbedConfigSuccess when getReportEmbedConfig is successful', (done) => {
      const endpoint = '/quotation/quotationEmbedConfig';
      const action = ReportsActions.getReportEmbedConfig({ endpoint });
      const output = ReportsActions.getReportEmbedConfigSuccess({
        reportConfiguration: { id: '456' } as ReportConfiguration,
      });

      actions$ = of(action);

      jest.spyOn(reportsService, 'getEmbedConfig').mockReturnValue(of({ id: '456' } as ReportConfiguration));

      effects.getReportEmbedConfig$.subscribe((result) => {
        expect(result).toEqual(output);
        done();
      });
    });

    it('should dispatch getReportEmbedConfigFailure when getReportEmbedConfig fails', (done) => {
      const endpoint = '/quotation/quotationEmbedConfig';
      const action = ReportsActions.getReportEmbedConfig({ endpoint });
      const output = ReportsActions.getReportEmbedConfigFailure({ error: new Error('error') });

      actions$ = of(action);

      jest.spyOn(reportsService, 'getEmbedConfig').mockReturnValue(throwError(() => new Error('error')));
      jest.spyOn(translocoService, 'translate').mockReturnValue('Failed to create report');
      const toastSpy = jest.spyOn(toastService, 'error');

      effects.getReportEmbedConfig$.subscribe((result) => {
        expect(result).toEqual(output);
        expect(translocoService.translate).toHaveBeenCalledWith('quotation.createReportFailure');
        expect(toastSpy).toHaveBeenCalledWith('Failed to create report');
        done();
      });
    });
  });

  describe('refreshToken$', () => {
    const expiration = new Date();
    beforeEach(() => {
      consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expiration.setMinutes(expiration.getMinutes() + 4);
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    [
      {
        action: ReportsActions.getReportEmbedConfigSuccess({
          reportConfiguration: {
            embedToken: { tokenId: 'tokenId' },
          } as ReportConfiguration,
        }),
      },
      {
        action: ReportsActions.refreshTokenSuccess({
          embedToken: { tokenId: 'tokenId' } as EmbedToken,
        }),
      },
    ].forEach((testCase) => {
      it('should refresh the token successfully', (done) => {
        jest.useFakeTimers();
        (reportsFacade.embedToken$ as BehaviorSubject<EmbedToken>).next({
          tokenId: 'testTokenId',
          expiration: expiration.toISOString(),
        } as EmbedToken);
        (reportsFacade.reportId$ as BehaviorSubject<string>).next('reportId');
        reportsService.refreshToken = jest.fn().mockReturnValue(of({ tokenId: 'tokenId' } as EmbedToken));

        const action = testCase.action;
        const output = ReportsActions.refreshTokenSuccess({ embedToken: { tokenId: 'tokenId' } as EmbedToken });

        actions$ = of(action);

        effects.refreshToken$.subscribe((result) => {
          expect(result).toEqual(output);

          done();
        });

        jest.advanceTimersByTime(4 * 60 * 1000);
      });
    });

    it('should not refresh if embedToken is not valid', (done) => {
      const action = ReportsActions.getReportEmbedConfigSuccess({
        reportConfiguration: {
          embedToken: { tokenId: undefined } as EmbedToken,
        } as ReportConfiguration,
      });

      (reportsFacade.embedToken$ as BehaviorSubject<EmbedToken>).next(null);

      actions$ = of(action);

      const emittedValues = [];
      effects.refreshToken$.subscribe({
        next(value) {
          emittedValues.push(value);
        },
        complete() {
          expect(emittedValues.length).toBe(0);
          done();
        },
      });
    });

    it('should retry to refresh token and update successfully', (done) => {
      jest.useFakeTimers();
      (reportsFacade.embedToken$ as BehaviorSubject<EmbedToken>).next({ tokenId: 'testTokenId' } as EmbedToken);
      (reportsFacade.reportId$ as BehaviorSubject<string>).next('reportId');
      reportsService.refreshToken = jest
        .fn()
        .mockReturnValueOnce(throwError(() => 'error'))
        .mockReturnValueOnce(of({ tokenId: 'tokenId' } as EmbedToken));

      const action = ReportsActions.getReportEmbedConfigSuccess({
        reportConfiguration: {
          embedToken: { tokenId: 'tokenId', expiration: expiration.toISOString() } as EmbedToken,
        } as ReportConfiguration,
      });

      actions$ = of(action);

      effects.refreshToken$.subscribe((result) => {
        expect(result).toEqual(
          ReportsActions.refreshTokenSuccess({ embedToken: { tokenId: 'tokenId' } as EmbedToken })
        );
        expect(reportsService.refreshToken).toHaveBeenCalledTimes(2);
        done();
      });
      jest.advanceTimersByTime(4 * 60 * 1000);
    });

    it('should retry to refresh token and fail', (done) => {
      jest.useFakeTimers();
      let refreshAttempts = 0;

      (reportsFacade.embedToken$ as BehaviorSubject<EmbedToken>).next({ tokenId: 'testTokenId' } as EmbedToken);
      (reportsFacade.reportId$ as BehaviorSubject<string>).next('reportId');
      reportsService.refreshToken = jest.fn().mockImplementation(() => {
        refreshAttempts++;
        return throwError(() => 'error');
      });

      const action = ReportsActions.getReportEmbedConfigSuccess({
        reportConfiguration: {
          embedToken: { tokenId: 'tokenId', expiration: expiration.toISOString() } as EmbedToken,
        } as ReportConfiguration,
      });

      actions$ = of(action);

      effects.refreshToken$.subscribe((result) => {
        if (refreshAttempts === 6) {
          expect(result).toEqual(ReportsActions.refreshTokenFailure({ error: 'error' }));
          done();
        }
      });

      for (let i = 0; i < 5; i++) {
        jest.advanceTimersByTime(4 * 60 * 1000);
      }
    });
  });
});
