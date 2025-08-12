import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { CloseoutActionTypes, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { firstValueFrom, Observable, ReplaySubject } from 'rxjs';
import { GeneralExpensesResolverService } from './general-expenses-resolver.service';
import { MockService } from 'ng-mocks';

describe('GeneralExpensesResolverService', () => {
  let actions$: ReplaySubject<any>;
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    closeoutFacade = MockService(CloseoutFacade, {
      loadGeneralExpense: jest.fn().mockName('loadGeneralExpense'),
    });

    estimatesApi = MockService(EstimatesApi);
    // Create a mock for the signal with default value
    const mockSignal = () => '12345';
    Object.defineProperty(estimatesApi, 'selectedEstimateId', {
      value: mockSignal,
      writable: true, // Allow tests to replace it
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should be created', () => {
    expect(GeneralExpensesResolverService).toBeDefined();
  });

  it('should throw error when no estimate is selected', async () => {
    // Arrange
    const mockNullSignal = () => null;
    estimatesApi.selectedEstimateId = mockNullSignal as any;

    // Act & Assert
    await expect(
      firstValueFrom(
        TestBed.runInInjectionContext(() => GeneralExpensesResolverService(undefined, undefined)) as Observable<boolean>
      ).catch((error) => Promise.reject(error))
    ).rejects.toThrow('No valid estimate selected.');
  });

  it('should load general expenses and return true on successful load', async () => {
    // Arrange
    const mockEstimateId = '12345';
    const mockEstimateSignal = () => mockEstimateId;
    estimatesApi.selectedEstimateId = mockEstimateSignal as any;

    // Act
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => GeneralExpensesResolverService(undefined, undefined)) as Observable<boolean>
    );

    // Emit success action
    actions$.next({ type: CloseoutActionTypes.GeneralExpenseLoaded });

    // Assert
    await expect(resolverPromise).resolves.toBe(true);
    expect(closeoutFacade.loadGeneralExpense).toHaveBeenCalledWith(mockEstimateId);
  });

  it('should throw error when general expense load fails', async () => {
    // Arrange
    const mockEstimateId = '12345';
    const mockError = { message: 'GeneralExpensesResolverService: General Expenses failed to load' };
    // Update the mock signal to return the mockEstimateId
    const mockEstimateSignal = () => mockEstimateId;
    estimatesApi.selectedEstimateId = mockEstimateSignal as any;

    // Spy on console.error to prevent actual logging during test
    jest.spyOn(console, 'error').mockImplementation();

    // Act
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => GeneralExpensesResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = { type: CloseoutActionTypes.GeneralExpenseLoadError, error: mockError };
    // Emit error action
    actions$.next(loadError);

    // Assert
    expect(closeoutFacade.loadGeneralExpense).toHaveBeenCalledWith(mockEstimateId);
    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith(mockError.message, {
      type: CloseoutActionTypes.GeneralExpenseLoadError,
      error: mockError,
    });
  });
});
