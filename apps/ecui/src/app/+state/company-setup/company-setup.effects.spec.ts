import { flush, TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError, concat, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { CompanySetupEffects } from './company-setup.effects';
import { CustomerActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupService } from '../../services/company-setup/company-setup.service';
import * as CompanySetupActions from './company-setup.actions';
import { fakeAsync, tick } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { ImportStatus } from '../../models/import-status.enum';

// Mock Actions and Services
describe('CompanySetupEffects', () => {
  let actions$: Observable<Action>;
  let effects: CompanySetupEffects;

  // Before each test, configure the TestBed
  beforeEach(() => {
    // Create a spy object for the service with its methods
    const companySetupServiceSpy = jasmine.createSpyObj('CompanySetupService', [
      'importCostLibraryCompanyDataAndCheckStatus',
      'importUnitsCompanyDataAndCheckStatus'
    ]);

    TestBed.configureTestingModule({
      providers: [
        CompanySetupEffects,
        provideMockActions(() => actions$),
        { provide: CompanySetupService, useValue: companySetupServiceSpy },
      ],
    });

    // Inject the necessary services and effects
    effects = TestBed.inject(CompanySetupEffects);
  });

  // Test suite for the startImportOnCustomerSelected$ effect
  describe('startImportOnCustomerSelected$', () => {
    it('should dispatch importInProgress action when CustomerSelected action is dispatched', () => {
        // Define customer for the test
        const customer: any = {
          accountId: '12345',
          accountName: 'Test Customer',
          expiration: '2026-01-01',
          sku: 'MEP-PRO',
          uuid: 'uuid-12345',
          productName: 'MEP Pro'
        };
        
        // Define the source action stream with the CustomerSelected action
        actions$ = hot('-a', { a: CustomerActions.CustomerSelected({ customer }) });
        // The effect should map CustomerSelected to importInProgress action
        const expected = hot('-a', { a: CompanySetupActions.importInProgress() });
        expect(effects.startImportOnCustomerSelected$).toBeObservable(expected);
      });
  });

  // Test suite for startImport$ effect
  describe('startImport$', () => {
    let companySetupService: any;
    
    beforeEach(() => {
      companySetupService = TestBed.inject(CompanySetupService);
    });
    
    it('should dispatch importCompleted when both imports are immediately completed', () => {
      // Setup service responses
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));
      companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));
      
      // Trigger the action
      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      
      // Expected result when both imports complete immediately
      const expected = hot('-a', { a: CompanySetupActions.importCompleted() });
      
      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch costLibraryImportCompleted and pollImportStatusUnits when only cost library is completed', () => {
      // Setup service responses
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));
      companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.IN_PROGRESS));
      
      // Trigger the action
      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      
      // Two actions should be emitted in sequence
      const expected = hot('-(bc)', { 
        b: CompanySetupActions.costLibraryImportCompleted(),
        c: CompanySetupActions.pollUnitsStatus()
      });
      
      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch pollImportStatusCostLibrary and unitsImportCompleted when only units is completed', () => {
      // Setup service responses
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.IN_PROGRESS));
      companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));
      
      // Trigger the action
      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      
      // Two actions should be emitted in sequence
      const expected = hot('-(bc)', { 
        b: CompanySetupActions.pollCostLibraryStatus(),
        c: CompanySetupActions.unitsImportCompleted()
      });
      
      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should dispatch pollImportStatusCostLibrary and pollImportStatusUnits when both imports are in progress', () => {
      // Setup service responses
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.IN_PROGRESS));
      companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.IN_PROGRESS));
      
      // Trigger the action
      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      
      // Two actions should be emitted in sequence
      const expected = hot('-(bc)', { 
        b: CompanySetupActions.pollCostLibraryStatus(),
        c: CompanySetupActions.pollUnitsStatus()
      });
      
      expect(effects.startImport$).toBeObservable(expected);
    });

    it('should handle errors and dispatch importCompleted', () => {
      // Setup service responses with an error
      companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(throwError(() => new Error('Network error')));
      companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.IN_PROGRESS));
      
      // Trigger the action
      actions$ = hot('-a', { a: CompanySetupActions.importInProgress() });
      
      // Should catch error and dispatch importCompleted
      const expected = hot('-a', { a: CompanySetupActions.importCompleted() });
      
      expect(effects.startImport$).toBeObservable(expected);
    });
  });

  // Test suite for the pollImportStatusCostLibrary$ effect
  describe('pollImportStatusCostLibrary$', () => {
    let companySetupService: any;
    
    beforeEach(() => {
      companySetupService = TestBed.inject(CompanySetupService);
    });

    it('should poll and dispatch costLibraryImportCompleted when status is "Completed"', fakeAsync(() => {
        // Subscribe to the effect to capture dispatched actions
        companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));

        // Trigger the polling
        actions$ = of(CompanySetupActions.pollCostLibraryStatus());
        
        effects.pollImportStatusCostLibrary$.subscribe(action => {
          expect(action).toEqual(CompanySetupActions.costLibraryImportCompleted());
        });

        tick(12000); 
    }));

    it('should poll and dispatch pollImportStatus then costLibraryImportCompleted when status changes from "In progress" to "Completed"', fakeAsync(() => {
        companySetupService.importCostLibraryCompanyDataAndCheckStatus.and.returnValues(
          of(ImportStatus.IN_PROGRESS),  // First call returns "In progress"
          of(ImportStatus.COMPLETED)     // Second call returns "Completed"
        );

        actions$ = of(CompanySetupActions.pollCostLibraryStatus());
        
        const dispatchedActions: any[] = [];
        
        // Start subscribing to the effect to capture all actions
        effects.pollImportStatusCostLibrary$.subscribe(action => {
          dispatchedActions.push(action);
        });

        // Trigger the initial polling
        actions$ = of(CompanySetupActions.pollCostLibraryStatus());
        
        tick(0);
        expect(dispatchedActions[0]).toEqual(CompanySetupActions.pollImportStatus());
        
        // Advance time to trigger the second poll
        tick(12000);
        
        // Verify second action is costLibraryImportCompleted
        expect(dispatchedActions.length).toBe(2);
        expect(dispatchedActions[1]).toEqual(CompanySetupActions.costLibraryImportCompleted());
        
        expect(companySetupService.importCostLibraryCompanyDataAndCheckStatus).toHaveBeenCalledTimes(2);
        
        flush();
    }));
  });

   describe('pollImportStatusUnits$', () => {
    let companySetupService: any;
    
    beforeEach(() => {
      companySetupService = TestBed.inject(CompanySetupService);
    });

    it('should poll and dispatch unitsImportCompleted when status is "Completed"', fakeAsync(() => {
        // Subscribe to the effect to capture dispatched actions
        companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValue(of(ImportStatus.COMPLETED));

        // Trigger the polling
        actions$ = of(CompanySetupActions.pollUnitsStatus());
        
        effects.pollImportStatusUnits$.subscribe(action => {
          expect(action).toEqual(CompanySetupActions.unitsImportCompleted());
        });

        tick(12000); 
    }));

    it('should poll and dispatch pollImportStatus then unitsImportCompleted when status changes from "In progress" to "Completed"', fakeAsync(() => {
        companySetupService.importUnitsCompanyDataAndCheckStatus.and.returnValues(
          of(ImportStatus.IN_PROGRESS),  // First call returns "In progress"
          of(ImportStatus.COMPLETED)     // Second call returns "Completed"
        );

        actions$ = of(CompanySetupActions.pollUnitsStatus());
        
        const dispatchedActions: any[] = [];
        
        // Start subscribing to the effect to capture all actions
        effects.pollImportStatusUnits$.subscribe(action => {
          dispatchedActions.push(action);
        });

        // Trigger the initial polling
        actions$ = of(CompanySetupActions.pollUnitsStatus());
        
        tick(0);
        expect(dispatchedActions[0]).toEqual(CompanySetupActions.pollImportStatus());
        
        // Advance time to trigger the second poll
        tick(12000);
        
        // Verify second action is costLibraryImportCompleted
        expect(dispatchedActions.length).toBe(2);
        expect(dispatchedActions[1]).toEqual(CompanySetupActions.unitsImportCompleted());
        
        expect(companySetupService.importUnitsCompanyDataAndCheckStatus).toHaveBeenCalledTimes(2);
        
        flush();
    }));
  });

  describe('timeoutImport$', () => {
    it('should dispatch importCompleted after timeout', fakeAsync(() => {
      const dispatchedActions: Action[] = [];

      // Set up actions$ before subscribing to the effect
      actions$ = of(CompanySetupActions.pollCostLibraryStatus());
      
      // Subscribe to the effect to capture actions
      effects.timeoutImport$.subscribe(action => dispatchedActions.push(action));
      
      // Simulate waiting for the timeout to occur
      tick(121000);

      // Verify that importCompleted was dispatched
      expect(dispatchedActions.length).toBe(1);
      expect(dispatchedActions[0]).toEqual(CompanySetupActions.importCompleted());

      flush();
    }));

    it('should be cancelled by importCompleted action', fakeAsync(() => {
      const dispatchedActions: Action[] = [];
      
      actions$ = concat(
        of(CompanySetupActions.pollCostLibraryStatus()),
        timer(50000).pipe(
          map(() => CompanySetupActions.importCompleted())
        )
      );
      
      // Subscribe to the effect
      effects.timeoutImport$.subscribe(action => dispatchedActions.push(action));
      
      tick(60000);
      
      expect(dispatchedActions.length).toBe(0);

      flush();
    }));
  });
});
