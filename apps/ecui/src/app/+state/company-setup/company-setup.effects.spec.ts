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

describe('CompanySetupEffects', () => {
  let actions$: Observable<any>;
  let effects: CompanySetupEffects;
  let companySetupService: CompanySetupService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CompanySetupEffects,
        CompanySetupService,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(CompanySetupEffects);
    companySetupService = TestBed.inject(CompanySetupService);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('startImportOnCustomerSelected$', () => {
    it('should dispatch importInProgress on CustomerSelected action', () => {
      const customer = { 
        id: '123', 
        name: 'Test Customer'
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
      expect(companySetupService.importCompanyDataAndCheckStatus).toHaveBeenCalled();
    });

    it('should dispatch pollImportStatus when status is not Completed', () => {
      spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and.returnValue(of('In progress'));

      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      const expected = hot('-b', { b: CompanySetupActions.pollImportStatus() });

      expect(effects.startImport$).toBeObservable(expected);
      expect(companySetupService.importCompanyDataAndCheckStatus).toHaveBeenCalled();
    });
  });

  fdescribe('pollImportStatus$', () => {
    beforeEach(() => {
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should dispatch importCompleted when status is Completed', () => {
      spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and.returnValue(of('Completed'));

      actions$ = hot('a', { a: CompanySetupActions.pollImportStatus() });
      const expected = hot('a', { a: CompanySetupActions.importCompleted() });

      expect(effects.pollImportStatus$).toBeObservable(expected);
      jasmine.clock().tick(1000);
      expect(companySetupService.importCompanyDataAndCheckStatus).toHaveBeenCalled();


      
      expect(effects.pollImportStatus$).toSatisfyOnFlush(() => {
        expect(effects.editMaterial$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.editMaterialSuccess({ payload: material }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled()
      });
    });

    // it('should dispatch pollImportStatus when status is In progress', () => {
    //   spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and.returnValue(of('In progress'));

    //   actions$ = hot('a', { a: CompanySetupActions.pollImportStatus() });
    //   const expected = hot('a', { a: CompanySetupActions.pollImportStatus() });

    //   expect(effects.pollImportStatus$).toBeObservable(expected);
    //   expect(companySetupService.importCompanyDataAndCheckStatus).toHaveBeenCalled();
    // });

    // it('should stop polling after maxDuration', () => {
    //   const pollSpy = spyOn(companySetupService, 'importCompanyDataAndCheckStatus').and
    //     .returnValue(of('In progress'));

    //   actions$ = hot('a', { a: CompanySetupActions.pollImportStatus() });
      
    //   // Start the effect
    //   effects.pollImportStatus$.subscribe();
      
    //   // Verify initial call
    //   expect(pollSpy).toHaveBeenCalledTimes(1);
      
    //   // Fast-forward just under the max duration (120000ms)
    //   jasmine.clock().tick(119000);
      
    //   // Should have been multiple calls due to the polling interval (2000ms)
    //   expect(pollSpy.calls.count()).toBeGreaterThan(1);
      
    //   // Fast-forward past the max duration
    //   jasmine.clock().tick(2000);
      
    //   // Get the count after max duration
    //   const callCountAtMaxDuration = pollSpy.calls.count();
      
    //   // Fast-forward more time after max duration
    //   jasmine.clock().tick(10000);
      
    //   // No additional calls should be made after max duration
    //   expect(pollSpy.calls.count()).toBe(callCountAtMaxDuration);
    // });
  });
});
