import { TestBed } from '@angular/core/testing';
import { CustomPropertiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, Subject, firstValueFrom } from 'rxjs';
import { CustomPropertiesResolver } from './custom-properties.resolver';

describe('CustomPropertiesResolver', () => {
  let customPropertiesFacade: CustomPropertiesFacade;

  beforeEach(() => {
    jest.resetAllMocks();
    customPropertiesFacade = MockService(CustomPropertiesFacade, {
      loadCustomProperties: jest.fn(),
      loadCustomPropertiesSuccess$: EMPTY,
      loadCustomPropertiesFailure$: EMPTY,
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: CustomPropertiesFacade, useFactory: () => customPropertiesFacade },
      ],
    });
  });

  it('should call loadCustomProperties on the facade', async () => {
    // Arrange
    const success$ = new Subject<any>();
    customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
    customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;

    // Act
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(CustomPropertiesResolver(undefined, undefined) as Observable<boolean>)
    );
    success$.next({ customProperties: [] });
    await resultPromise;

    // Assert
    expect(customPropertiesFacade.loadCustomProperties).toHaveBeenCalledTimes(1);
  });

  it('should resolve true when loadCustomPropertiesSuccess$ emits', async () => {
    // Arrange
    const success$ = new Subject<any>();
    customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
    customPropertiesFacade.loadCustomPropertiesFailure$ = EMPTY;

    // Act
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(CustomPropertiesResolver(undefined, undefined) as Observable<boolean>)
    );
    success$.next({ customProperties: [] });
    const result = await resultPromise;

    // Assert
    expect(result).toBe(true);
  });

  it('should resolve true when loadCustomPropertiesFailure$ emits', async () => {
    // Arrange
    customPropertiesFacade.loadCustomPropertiesSuccess$ = EMPTY;
    const failure$ = new Subject<any>();
    customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();

    // Act
    const resultPromise = TestBed.runInInjectionContext(() =>
      firstValueFrom(CustomPropertiesResolver(undefined, undefined) as Observable<boolean>)
    );
    failure$.next({ error: 'load failed' });
    const result = await resultPromise;

    // Assert
    expect(result).toBe(true);
  });

  it('should only emit once when both success$ and failure$ emit', () => {
    // Arrange
    const success$ = new Subject<any>();
    const failure$ = new Subject<any>();
    customPropertiesFacade.loadCustomPropertiesSuccess$ = success$.asObservable();
    customPropertiesFacade.loadCustomPropertiesFailure$ = failure$.asObservable();

    const emissions: boolean[] = [];
    const resolver$ = TestBed.runInInjectionContext(() =>
      CustomPropertiesResolver(undefined, undefined) as Observable<boolean>
    );

    // Act
    const subscription = resolver$.subscribe((val) => emissions.push(val));
    success$.next({ customProperties: [] });
    failure$.next({ error: 'some error' });
    subscription.unsubscribe();

    // Assert
    expect(emissions).toHaveLength(1);
    expect(emissions[0]).toBe(true);
  });
});
