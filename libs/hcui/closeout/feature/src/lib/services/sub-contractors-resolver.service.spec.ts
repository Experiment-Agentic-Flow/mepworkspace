import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { CloseoutActionTypes, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { firstValueFrom, Observable, ReplaySubject } from 'rxjs';
import { SubContractorsResolverService } from './sub-contractors-resolver.service';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('SubContractorsResolverService', () => {
  let actions$: ReplaySubject<any>;
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    closeoutFacade = MockService(CloseoutFacade, {
      loadSubcontractors: jest.fn().mockName('loadSubcontractors'),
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
    expect(SubContractorsResolverService).toBeDefined();
  });

  it('should throw error when no estimate is selected', async () => {
    // Arrange
    estimatesApi.selectedEstimateId = signal<string | null>(null);

    // Act & Assert
    await expect(
      firstValueFrom(
        TestBed.runInInjectionContext(() => SubContractorsResolverService(undefined, undefined)) as Observable<boolean>
      ).catch((error) => Promise.reject(error))
    ).rejects.toThrow('No valid estimate selected.');
  });

  it('should load subcontractors and return true on successful load', async () => {
    // Arrange
    const mockEstimateId = '12345';
   
    // Act
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => SubContractorsResolverService(undefined, undefined)) as Observable<boolean>
    );

    // Emit success action
    actions$.next({ type: CloseoutActionTypes.SubLoaded });

    // Assert
    await expect(resolverPromise).resolves.toBe(true);
    expect(closeoutFacade.loadSubcontractors).toHaveBeenCalledWith(mockEstimateId);
  });

  it('should throw error when subcontractors load fails', async () => {
    // Arrange
    const mockEstimateId = '12345';
    const mockError = { message: 'SubContractorsResolverService: Subcontractors failed to load' };
  
    // Spy on console.error to prevent actual logging during test
    jest.spyOn(console, 'error').mockImplementation();

    // Act
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => SubContractorsResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = { type: CloseoutActionTypes.SubLoadError, error: mockError };
    // Emit error action
    actions$.next(loadError);

    // Assert
    expect(closeoutFacade.loadSubcontractors).toHaveBeenCalledWith(mockEstimateId);
    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith(mockError.message, {
      type: CloseoutActionTypes.SubLoadError,
      error: mockError,
    });
  });
});
