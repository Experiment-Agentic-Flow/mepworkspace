import { TestBed } from '@angular/core/testing';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import {
  CustomPropertiesFacade,
  MergePropertiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, Subject, firstValueFrom, of } from 'rxjs';
import { QuantityTakeoffResolver } from './quantity-takeoff.resolver';

describe('QuantityTakeoffResolver', () => {
  let actions$: Observable<any>;
  let modelsApi: ModelsApi;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let customPropertiesFacade: CustomPropertiesFacade;
  let mergePropertiesFacade: MergePropertiesFacade;
  let estimatesApi: EstimatesApi;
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
      },
    });

    // Create mock for QuantityTakeoffManagerFacade
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      loadQuantityTakeoffData: jest.fn().mockName('loadQuantityTakeoffData'),
    });

    // Create mock for CustomPropertiesFacade - resolves immediately by default so
    // existing model-loading tests below are unaffected; ordering-specific tests
    // override loadCustomPropertiesSuccess$/loadCustomPropertiesFailure$ with Subjects.
    customPropertiesFacade = MockService(CustomPropertiesFacade, {
      loadCustomProperties: jest.fn().mockName('loadCustomProperties'),
      loadCustomPropertiesSuccess$: of({ customProperties: [] }),
      loadCustomPropertiesFailure$: EMPTY,
    });

    // Create mock for CustomPropertiesFacade - resolves immediately by default so
    // existing model-loading tests below are unaffected; ordering-specific tests
    // override loadCustomPropertiesSuccess$/loadCustomPropertiesFailure$ with Subjects.
    customPropertiesFacade = MockService(CustomPropertiesFacade, {
      loadCustomProperties: jest.fn().mockName('loadCustomProperties'),
      loadCustomPropertiesSuccess$: of({ customProperties: [] }),
      loadCustomPropertiesFailure$: EMPTY,
    });

    // Create mock for MergePropertiesFacade - resolves immediately by default so
    // existing model-loading tests below are unaffected; ordering-specific tests
    // override loadMergedPropertiesSuccess$/loadMergedPropertiesFailure$ with Subjects.
    mergePropertiesFacade = MockService(MergePropertiesFacade, {
      loadMergedProperties: jest.fn().mockName('loadMergedProperties'),
      loadMergedPropertiesSuccess$: of({ mergedProperties: [] }),
      loadMergedPropertiesFailure$: EMPTY,
    });

    // Create mock for EstimatesApi
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: jest.fn().mockReturnValue('estimate-1'),
    });

    // Configure TestBed
    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: ModelsApi, useValue: modelsApi },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
        { provide: CustomPropertiesFacade, useFactory: () => customPropertiesFacade },
        { provide: MergePropertiesFacade, useFactory: () => mergePropertiesFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should wait for models to be loaded before proceeding', async () => {
    const mockModels = [
      { id: '1', name: 'Model 1' },
      { id: '2', name: 'Model 2' },
    ];

    // Create spy for loadQuantityTakeoffData
    const downloadSpy = jest.spyOn(quantityTakeoffManagerFacade, 'loadQuantityTakeoffData');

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

    // Verify loadQuantityTakeoffData was called with the right models
    expect(downloadSpy).toHaveBeenCalledTimes(1);
    expect(downloadSpy).toHaveBeenCalledWith(mockModels);
  });

  it('should handle errors and return false', async () => {
    // Set up error scenario
    const errorMessage = 'Test error';
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Override models$ to throw an error
    jest.spyOn(modelsApi, 'models$', 'get').mockReturnValue(
      new Observable((subscriber) => {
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

    // Verify loadQuantityTakeoffData was not called
    expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).not.toHaveBeenCalled();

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
    expect(consoleLogSpy).toHaveBeenCalledWith('Models loaded and QTO data load initiated, proceeding with navigation');
    expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).toHaveBeenCalledWith(mockModels);

    // Restore console.log
    consoleLogSpy.mockRestore();
  });

  it('should only take one emission from modelsLoaded$ stream', async () => {
    const mockModels = [{ id: '1', name: 'Model 1' }];
    const downloadSpy = jest.spyOn(quantityTakeoffManagerFacade, 'loadQuantityTakeoffData');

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

    // Verify loadQuantityTakeoffData was only called once with the first models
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
      firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>).then(() => {
        resolverCompleted = true;
      })
    );

    // Wait a short time to verify resolver hasn't completed
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(resolverCompleted).toBe(false);

    // Now set models as loaded
    modelsLoaded$.next(true);

    // Wait for resolver to complete
    await resultPromise;

    // Verify resolver completed and called the facade method
    expect(resolverCompleted).toBe(true);
    expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).toHaveBeenCalledWith(mockModels);
  });

  describe('custom properties loading', () => {
    it('should call loadCustomProperties on the facade', async () => {
      // Arrange
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      await TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert
      expect(customPropertiesFacade.loadCustomProperties).toHaveBeenCalledTimes(1);
    });

    it('should resolve true when loadCustomPropertiesFailure$ emits (custom properties failure should not block navigation)', async () => {
      // Arrange
      const failure$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = EMPTY;
      customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );
      failure$.next({ error: 'load failed' });
      const result = await resultPromise;

      // Assert
      expect(result).toBe(true);
    });

    it('should not trigger model download until custom properties have loaded (prevents race condition)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      // Act - start resolver; models are already loaded and fetched, but custom properties
      // haven't settled yet, so the download must still be held back
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert - download must not happen before custom properties settle
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).not.toHaveBeenCalled();

      // Now let custom properties settle
      success$.next({ customProperties: [] });
      await resultPromise;

      // Assert - download proceeds only after custom properties resolved
      expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).toHaveBeenCalledWith(mockModels);
    });

    it('should not lose the custom properties outcome when models take longer to load (no hanging resolver)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;

      // Act - invoking the resolver eagerly subscribes to the custom properties outcome
      const resolver$ = TestBed.runInInjectionContext(
        () => QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>
      );

      // Custom properties settle immediately, well before models finish loading (slow model load)
      success$.next({ customProperties: [] });

      const resultPromise = firstValueFrom(resolver$);
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      const result = await resultPromise;

      // Assert - the earlier custom properties emission was not lost; resolver still completes
      expect(result).toBe(true);
      expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).toHaveBeenCalledWith(mockModels);
    });

    it('should only take one emission when both success$ and failure$ emit', async () => {
      // Arrange
      const success$ = new Subject<any>();
      const failure$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );
      success$.next({ customProperties: [] });
      failure$.next({ error: 'some error' });
      await resultPromise;

      // Assert - only one download should have been triggered
      expect(quantityTakeoffManagerFacade.loadQuantityTakeoffData).toHaveBeenCalledTimes(1);
    });
  });

  describe('custom properties loading', () => {
    it('should call loadCustomProperties on the facade', async () => {
      // Arrange
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      await TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert
      expect(customPropertiesFacade.loadCustomProperties).toHaveBeenCalledTimes(1);
    });

    it('should resolve true when loadCustomPropertiesFailure$ emits (custom properties failure should not block navigation)', async () => {
      // Arrange
      const failure$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = EMPTY;
      customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );
      failure$.next({ error: 'load failed' });
      const result = await resultPromise;

      // Assert
      expect(result).toBe(true);
    });

    it('should not trigger model download until custom properties have loaded (prevents race condition)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      // Act - start resolver; models are already loaded and fetched, but custom properties
      // haven't settled yet, so the download must still be held back
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert - download must not happen before custom properties settle
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).not.toHaveBeenCalled();

      // Now let custom properties settle
      success$.next({ customProperties: [] });
      await resultPromise;

      // Assert - download proceeds only after custom properties resolved
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
    });

    it('should not lose the custom properties outcome when models take longer to load (no hanging resolver)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;

      // Act - invoking the resolver eagerly subscribes to the custom properties outcome
      const resolver$ = TestBed.runInInjectionContext(
        () => QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>
      );

      // Custom properties settle immediately, well before models finish loading (slow model load)
      success$.next({ customProperties: [] });

      const resultPromise = firstValueFrom(resolver$);
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      const result = await resultPromise;

      // Assert - the earlier custom properties emission was not lost; resolver still completes
      expect(result).toBe(true);
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
    });

    it('should only take one emission when both success$ and failure$ emit', async () => {
      // Arrange
      const success$ = new Subject<any>();
      const failure$ = new Subject<any>();
      customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
      customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );
      success$.next({ customProperties: [] });
      failure$.next({ error: 'some error' });
      await resultPromise;

      // Assert - only one download should have been triggered
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledTimes(1);
    });
  });

  describe('merge properties loading', () => {
    it('should call loadMergedProperties on the facade with the selected estimate id', async () => {
      // Arrange
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      await TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert
      expect(mergePropertiesFacade.loadMergedProperties).toHaveBeenCalledTimes(1);
      expect(mergePropertiesFacade.loadMergedProperties).toHaveBeenCalledWith('estimate-1');
    });

    it('should resolve true when loadMergedPropertiesFailure$ emits (merge properties failure should not block navigation)', async () => {
      // Arrange
      const failure$ = new Subject<any>();
      mergePropertiesFacade.loadMergedPropertiesSuccess$ = EMPTY;
      mergePropertiesFacade.loadMergedPropertiesFailure$ = failure$.asObservable();
      models$.next([{ id: '1', name: 'Model 1' }]);
      modelsLoaded$.next(true);

      // Act
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );
      failure$.next({ error: 'load failed' });
      const result = await resultPromise;

      // Assert
      expect(result).toBe(true);
    });

    it('should not trigger model download until merge properties have loaded (prevents race condition)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      mergePropertiesFacade.loadMergedPropertiesSuccess$ = success$.asObservable();
      mergePropertiesFacade.loadMergedPropertiesFailure$ = EMPTY;
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      // Act - start resolver; models are already loaded and fetched, and custom properties settle
      // immediately (default mock), but merge properties haven't settled yet, so the download must
      // still be held back
      const resultPromise = TestBed.runInInjectionContext(() =>
        firstValueFrom(QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>)
      );

      // Assert - download must not happen before merge properties settle
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).not.toHaveBeenCalled();

      // Now let merge properties settle
      success$.next({ mergedProperties: [] });
      await resultPromise;

      // Assert - download proceeds only after merge properties resolved
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
    });

    it('should not lose the merge properties outcome when models take longer to load (no hanging resolver)', async () => {
      // Arrange
      const success$ = new Subject<any>();
      mergePropertiesFacade.loadMergedPropertiesSuccess$ = success$.asObservable();
      mergePropertiesFacade.loadMergedPropertiesFailure$ = EMPTY;

      // Act - invoking the resolver eagerly subscribes to the merge properties outcome
      const resolver$ = TestBed.runInInjectionContext(
        () => QuantityTakeoffResolver(undefined, undefined) as Observable<boolean>
      );

      // Merge properties settle immediately, well before models finish loading (slow model load)
      success$.next({ mergedProperties: [] });

      const resultPromise = firstValueFrom(resolver$);
      const mockModels = [{ id: '1', name: 'Model 1' }];
      models$.next(mockModels);
      modelsLoaded$.next(true);

      const result = await resultPromise;

      // Assert - the earlier merge properties emission was not lost; resolver still completes
      expect(result).toBe(true);
      expect(quantityTakeoffManagerFacade.downloadConnectModelsData).toHaveBeenCalledWith(mockModels);
    });
  });
});
