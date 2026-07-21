import { flush, TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError, concat, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { CompanySetupEffects } from './company-setup.effects';
import { LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupService } from '../../services/company-setup/company-setup.service';
import * as CompanySetupActions from './company-setup.actions';
import { fakeAsync, tick } from '@angular/core/testing';
import { hot } from 'jest-marbles';
import { ImportStatus } from '../../models/import-status.enum';
import { Logger } from '@hcworkspace/shared/utilities/logger';

describe('CompanySetupEffects', () => {
  let actions$: Observable<Action>;
  let effects: CompanySetupEffects;
  let companySetupService: jest.Mocked<CompanySetupService>;
  let logger: jest.Mocked<Logger>;

  beforeEach(() => {
    const companySetupServiceSpy = {
      importCostLibraryCompanyDataAndCheckStatus: jest.fn(),
      importUnitsCompanyDataAndCheckStatus: jest.fn(),
    };
    const loggerSpy = { error: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        CompanySetupEffects,
        provideMockActions(() => actions$),
        { provide: CompanySetupService, useValue: companySetupServiceSpy },
        { provide: Logger, useValue: loggerSpy },
      ],
    });

    effects = TestBed.inject(CompanySetupEffects);
    companySetupService = TestBed.inject(CompanySetupService) as jest.Mocked<CompanySetupService>;
    logger = TestBed.inject(Logger) as jest.Mocked<Logger>;
  });

  describe('startImportOnLoadLicenseSuccess$', () => {
    it('should dispatch importInProgress when loadLicenseSuccess is dispatched', () => {
      const license: any = { id: '12345' };

      actions$ = hot('-a', { a: LicenseActions.loadLicenseSuccess({ license }) });
      const expected = hot('-a', { a: CompanySetupActions.importInProgress() });

      expect(effects.startImportOnLoadLicenseSuccess$).toBeObservable(expected);
    });

    it('should dispatch importInProgress regardless of license data when loadLicenseSuccess is dispatched', () => {
      const license: any = { id: 'other-id', someField: 'value' };

      actions$ = hot('-a', { a: LicenseActions.loadLicenseSuccess({ license }) });
      const expected = hot('-a', { a: CompanySetupActions.importInProgress() });

      expect(effects.startImportOnLoadLicenseSuccess$).toBeObservable(expected);
    });
  });

  describe('startImport$', () => {
    it('should dispatch importCompleted when both imports are immediately completed', () => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });

      const expected = hot('-a', { a: CompanySetupActions.importCompleted() });

      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch costLibraryImportCompleted and pollUnitsStatus when only cost library is completed', () => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.IN_PROGRESS));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });

      const expected = hot('-(bc)', {
        b: CompanySetupActions.costLibraryImportCompleted(),
        c: CompanySetupActions.pollUnitsStatus(),
      });

      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch pollCostLibraryStatus and unitsImportCompleted when only units is completed', () => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.IN_PROGRESS));
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });

      const expected = hot('-(bc)', {
        b: CompanySetupActions.pollCostLibraryStatus(),
        c: CompanySetupActions.unitsImportCompleted(),
      });

      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch pollCostLibraryStatus and pollUnitsStatus when both imports are in progress', () => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.IN_PROGRESS));
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.IN_PROGRESS));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });

      const expected = hot('-(bc)', {
        b: CompanySetupActions.pollCostLibraryStatus(),
        c: CompanySetupActions.pollUnitsStatus(),
      });

      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch importCompleted, log the error and call both services when cost library throws an error', () => {
      const error = new Error('Network error');
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(throwError(() => error));
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.IN_PROGRESS));

      actions$ = of(CompanySetupActions.importInProgress());

      const dispatchedActions: any[] = [];
      effects.startImport$.subscribe((action) => dispatchedActions.push(action));

      expect(dispatchedActions).toEqual([CompanySetupActions.importCompleted()]);
      expect(companySetupService.importUnitsCompanyDataAndCheckStatus).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalledWith('Company setup import failed', error);
    });
  });

  describe('pollImportStatusCostLibrary$', () => {
    it('should dispatch costLibraryImportCompleted when status is COMPLETED on first poll', fakeAsync(() => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));

      actions$ = of(CompanySetupActions.pollCostLibraryStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusCostLibrary$.subscribe((action) => dispatchedActions.push(action));

      tick(0);

      expect(dispatchedActions.length).toBe(1);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.costLibraryImportCompleted());
      expect(companySetupService.importCostLibraryCompanyDataAndCheckStatus).toHaveBeenCalledTimes(1);

      flush();
    }));

    it('should dispatch pollImportStatus then costLibraryImportCompleted when status changes from IN_PROGRESS to COMPLETED', fakeAsync(() => {
      companySetupService.importCostLibraryCompanyDataAndCheckStatus
        .mockReturnValueOnce(of(ImportStatus.IN_PROGRESS))
        .mockReturnValueOnce(of(ImportStatus.COMPLETED));

      actions$ = of(CompanySetupActions.pollCostLibraryStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusCostLibrary$.subscribe((action) => dispatchedActions.push(action));

      tick(0);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.pollImportStatus());

      tick(12000);

      expect(dispatchedActions.length).toBe(2);
      expect(dispatchedActions[1]).toEqual(CompanySetupActions.costLibraryImportCompleted());
      expect(companySetupService.importCostLibraryCompanyDataAndCheckStatus).toHaveBeenCalledTimes(2);

      flush();
    }));

    it('should dispatch costLibraryImportCompleted and log the error when polling throws', fakeAsync(() => {
      const error = new Error('Network error');
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.mockReturnValue(throwError(() => error));

      actions$ = of(CompanySetupActions.pollCostLibraryStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusCostLibrary$.subscribe((action) => dispatchedActions.push(action));

      tick(0);

      expect(dispatchedActions).toEqual([CompanySetupActions.costLibraryImportCompleted()]);
      expect(logger.error).toHaveBeenCalledWith('Cost library import status polling failed', error);

      flush();
    }));
  });

  describe('pollImportStatusUnits$', () => {
    it('should dispatch unitsImportCompleted when status is COMPLETED on first poll', fakeAsync(() => {
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(of(ImportStatus.COMPLETED));

      actions$ = of(CompanySetupActions.pollUnitsStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusUnits$.subscribe((action) => dispatchedActions.push(action));

      tick(0);

      expect(dispatchedActions.length).toBe(1);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.unitsImportCompleted());
      expect(companySetupService.importUnitsCompanyDataAndCheckStatus).toHaveBeenCalledTimes(1);

      flush();
    }));

    it('should dispatch pollImportStatus then unitsImportCompleted when status changes from IN_PROGRESS to COMPLETED', fakeAsync(() => {
      companySetupService.importUnitsCompanyDataAndCheckStatus
        .mockReturnValueOnce(of(ImportStatus.IN_PROGRESS))
        .mockReturnValueOnce(of(ImportStatus.COMPLETED));

      actions$ = of(CompanySetupActions.pollUnitsStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusUnits$.subscribe((action) => dispatchedActions.push(action));

      tick(0);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.pollImportStatus());

      tick(12000);

      expect(dispatchedActions.length).toBe(2);
      expect(dispatchedActions[1]).toEqual(CompanySetupActions.unitsImportCompleted());
      expect(companySetupService.importUnitsCompanyDataAndCheckStatus).toHaveBeenCalledTimes(2);

      flush();
    }));

    it('should dispatch unitsImportCompleted and log the error when polling throws', fakeAsync(() => {
      const error = new Error('Network error');
      companySetupService.importUnitsCompanyDataAndCheckStatus.mockReturnValue(throwError(() => error));

      actions$ = of(CompanySetupActions.pollUnitsStatus());

      const dispatchedActions: any[] = [];
      effects.pollImportStatusUnits$.subscribe((action) => dispatchedActions.push(action));

      tick(0);

      expect(dispatchedActions).toEqual([CompanySetupActions.unitsImportCompleted()]);
      expect(logger.error).toHaveBeenCalledWith('Units import status polling failed', error);

      flush();
    }));
  });

  describe('timeoutImport$', () => {
    it('should dispatch importCompleted after 120 seconds when pollCostLibraryStatus triggers the timeout', fakeAsync(() => {
      const dispatchedActions: Action[] = [];

      actions$ = of(CompanySetupActions.pollCostLibraryStatus());
      effects.timeoutImport$.subscribe((action) => dispatchedActions.push(action));

      tick(121000);

      expect(dispatchedActions.length).toBe(1);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.importCompleted());
      expect(dispatchedActions[0].type).toBe('[Company Setup] Import Completed');

      flush();
    }));

    it('should not dispatch importCompleted when importCompleted action cancels the timeout before 120 seconds', fakeAsync(() => {
      const dispatchedActions: Action[] = [];

      actions$ = concat(
        of(CompanySetupActions.pollCostLibraryStatus()),
        timer(50000).pipe(map(() => CompanySetupActions.importCompleted()))
      );

      effects.timeoutImport$.subscribe((action) => dispatchedActions.push(action));

      tick(60000);

      expect(dispatchedActions.length).toBe(0);

      flush();
    }));
  });
});
