import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';
import { environment } from '../../../environments/environment';
import { CompanySetupEffects } from './company-setup.effects';
import * as CompanySetupActions from './company-setup.actions';
import { CustomerActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from 'ng-mocks';
import { CompanySetupService } from '../../services/company-setup/company-setup.service';
import { TestScheduler } from 'rxjs/testing';

describe('CompanySetupEffects', () => {
  let actions$: Observable<any>;
  let effects: CompanySetupEffects;
  let companySetupService: CompanySetupService;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CompanySetupEffects, CompanySetupService, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(CompanySetupEffects);
    companySetupService = TestBed.inject(CompanySetupService);
    
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('startImportOnCustomerSelected$', () => {
    it('should dispatch importInProgress on CustomerSelected action', () => {
      const customer = {
        id: '123',
        name: 'Test Customer',
      } as unknown as Customer;

      actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer }) });

      const expected = hot('a', { a: CompanySetupActions.importInProgress() });

      expect(effects.startImportOnCustomerSelected$).toBeObservable(expected);
    });
  });

  describe('startImport$', () => {
    it('should dispatch importCompleted when status is Completed', () => {
      spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and.returnValue(of('Completed'));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      const expected = hot('-b', { b: CompanySetupActions.importCompleted() });

      expect(effects.startImport$).toBeObservable(expected);
      expect(companySetupService.importCostLibraryCompanyDataAndCheckStatus).toHaveBeenCalled();
    });

    it('should dispatch pollImportStatus when status is not Completed', () => {
      spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and.returnValue(of('In progress'));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      const expected = hot('-b', { b: CompanySetupActions.pollImportStatus() });

      expect(effects.startImport$).toBeObservable(expected);
      expect(companySetupService.importCostLibraryCompanyDataAndCheckStatus).toHaveBeenCalled();
    });
  });

  describe('timeoutImport$', () => {
    it('should dispatch importCompleted after max duration', () => {
      testScheduler.run(({ cold, hot, expectObservable }) => {
        // Mock the actions stream
        actions$ = hot('a', { a: CompanySetupActions.pollImportStatus() });
        
        // Using virtual time advancement for the timer
        const expected = '120000ms a';
        
        expectObservable(effects.timeoutImport$).toBe(expected, {
          a: CompanySetupActions.importCompleted()
        });
      });
    });

    it('should stop if importCompleted is dispatched before timeout', () => {
      testScheduler.run(({ cold, hot, expectObservable }) => {
        // Mock the actions stream - pollImportStatus followed by importCompleted
        actions$ = hot('a 50000ms b', { 
          a: CompanySetupActions.pollImportStatus(),
          b: CompanySetupActions.importCompleted()
        });
        
        // Should not emit anything because importCompleted completes the effect
        const expected = '';
        
        expectObservable(effects.timeoutImport$).toBe(expected);
      });
    });
  });
});
