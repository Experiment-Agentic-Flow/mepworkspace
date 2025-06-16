import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, firstValueFrom, of } from 'rxjs';
import { QuantityTakeoffResolver } from './quantity-takeoff.resolver';

describe('QuantityTakeoffResolver', () => {
  let actions$: Observable<any>;
  let modelsApi: ModelsApi;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let modelsLoaded$: BehaviorSubject<boolean>;
  let models$: BehaviorSubject<any[]>;

  beforeEach(() => {
    // Create BehaviorSubjects to control the observable streams in tests
    modelsLoaded$ = new BehaviorSubject<boolean>(false);
    models$ = new BehaviorSubject<any[]>([]);

    // Create mock for ModelsApi
    modelsApi = MockService(ModelsApi, {
      get modelsLoaded$() {
        return modelsLoaded$.asObservable();
      },
      get models$() {
        return models$.asObservable();
      }
    });

    // Create mock for QuantityTakeoffManagerFacade
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      downloadConnectModelsData: jest.fn().mockName('downloadConnectModelsData')
    });

    // Configure TestBed
    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: ModelsApi, useValue: modelsApi },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade }
      ]
    });
  });

  it('should wait for models to be loaded before proceeding', async () => {
    const mockModels = [{ id: '1', name: 'Model 1' }, { id: '2', name: 'Model 2' }];
    
    // Create spy for downloadConnectModelsData
    const downloadSpy = jest.spyOn(quantityTakeoffManagerFacade, 'downloadConnectModelsData');
    
    // Execute resolver (it won't complete until models are loaded)
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
    );
    
    // Update models and set models as loaded
    models$.next(mockModels);
    modelsLoaded$.next(true);
    
    // Now wait for the resolver to complete
    const result = await resultPromise;
    
    // Verify the resolver completed successfully
    expect(result).toBe(true);
    
    // Verify downloadConnectModelsData was called with the right models
    expect(downloadSpy).toHaveBeenCalledTimes(1);
    expect(downloadSpy).toHaveBeenCalledWith(mockModels);
  });

  it('should handle errors and return false', async () => {
    // Set up error scenario
    const errorMessage = 'Test error';
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    // Override models$ to throw an error
    jest.spyOn(modelsApi, 'models$', 'get').mockReturnValue(
      new Observable(subscriber => {
        subscriber.error(new Error(errorMessage));
      })
    );
    
    // Trigger models loaded
    modelsLoaded$.next(true);
    
    // Execute the resolver and wait for completion
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
    );
    
    // Verify error handling works correctly
    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(consoleErrorSpy.mock.calls[0][0]).toBe('Error in QuantityTakeoffResolver:');
    
    // Verify downloadConnectModelsData was not called
    expect(quantityTakeoffManagerFacade.downloadConnectModelsData).not.toHaveBeenCalled();
    
    // Restore console.error
    consoleErrorSpy.mockRestore();
  });

  it('should log message when navigation proceeds', async () => {
    const mockModels = [{ id: '1', name: 'Model 1' }];
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
    // Set up successful path
    models$.next(mockModels);
    modelsLoaded$.next(true);
    
    // Execute resolver
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
    );
    
    // Verify success
    expect(result).toBe(true);
    expect(consoleLogSpy).toHaveBeenCalledWith('Models loaded and download initiated, proceeding with navigation');
    expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
    
    // Restore console.log
    consoleLogSpy.mockRestore();
  });

  it('should only take one emission from modelsLoaded$ stream', async () => {
    const mockModels = [{ id: '1', name: 'Model 1' }];
    const downloadSpy = jest.spyOn(quantityTakeoffManagerFacade, 'downloadConnectModelsData');
    
    // Start resolver execution
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
    );
    
    // Set models and mark as loaded
    models$.next(mockModels);
    modelsLoaded$.next(true);
    
    // Wait for resolver to complete
    await resultPromise;
    
    // Change models and emit loaded again
    const newModels = [{ id: '2', name: 'Model 2' }];
    models$.next(newModels);
    modelsLoaded$.next(false);
    modelsLoaded$.next(true);
    
    // Verify downloadConnectModelsData was only called once with the first models
    expect(downloadSpy).toHaveBeenCalledTimes(1);
    expect(downloadSpy).toHaveBeenCalledWith(mockModels);
    expect(downloadSpy).not.toHaveBeenCalledWith(newModels);
  });

  it('should not proceed until models are loaded', async () => {
    // Set up test data
    const mockModels = [{ id: '1', name: 'Model 1' }];
    models$.next(mockModels);
    
    // Create a timeout promise to check if resolver completes
    let resolverCompleted = false;
    
    // Start resolver execution (it shouldn't complete yet)
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
        .then(() => { resolverCompleted = true; })
    );
    
    // Wait a short time to verify resolver hasn't completed
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(resolverCompleted).toBe(false);
    
    // Now set models as loaded
    modelsLoaded$.next(true);
    
    // Wait for resolver to complete
    await resultPromise;
    
    // Verify resolver completed and called the facade method
    expect(resolverCompleted).toBe(true);
    expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
  });
});