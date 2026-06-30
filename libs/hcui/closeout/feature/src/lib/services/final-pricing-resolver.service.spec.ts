import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  CloseoutActionTypes,
  CloseoutFacade,
  loadBreakdownUsingLineItemSuccess,
  loadFinalPricingUsingLineItemFailure,
  loadTotalLaborAndTotalPriceFromLineItemFailure,
  loadTotalLaborAndTotalPriceFromLineItemSuccess,
} from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { firstValueFrom, Observable, ReplaySubject } from 'rxjs';
import { FinalPricingResolverService } from './final-pricing-resolver.service';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('FinalPricingResolverService', () => {
  let actions$: ReplaySubject<any>;
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    closeoutFacade = MockService(CloseoutFacade, {
      loadTotalLaborAndTotalPriceFromLineItem: jest.fn().mockName('loadTotalLaborAndTotalPriceFromLineItem'),
      loadLaborBreakdown: jest.fn().mockName('loadLaborBreakdown'),
      loadTotalLaborUsingLineItemData: jest.fn().mockName('loadTotalLaborUsingLineItemData'),
      loadFinalPricingUsingLineItemData: jest.fn().mockName('loadFinalPricingUsingLineItemData'),
      loadBreakdownUsingLineItemData: jest.fn().mockName('loadBreakdownUsingLineItemData'),
      lineItemTotalLaborAndTotalPrice$: new ReplaySubject<any>(1),
      lineItemBreakdowns$: new ReplaySubject<any>(1),
    });

    estimatesApi = MockService(EstimatesApi);
    const mockSignal = () => '12345';
    Object.defineProperty(estimatesApi, 'selectedEstimateId', {
      value: mockSignal,
      writable: true,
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
    expect(FinalPricingResolverService).toBeDefined();
  });

  it('should throw error when no estimate is selected', async () => {
    estimatesApi.selectedEstimateId = signal<string | null>(null);

    await expect(
      firstValueFrom(
        TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
      ).catch((error) => Promise.reject(error))
    ).rejects.toThrow('No valid estimate selected.');
  });

  it('should load final pricing and resolve true on all success actions', async () => {
    const mockEstimateId = '12345';
    // Simulate selectors emitting required values
    (closeoutFacade.lineItemTotalLaborAndTotalPrice$ as ReplaySubject<any>).next({ totalLabor: 10, totalPrice: 100 });
    (closeoutFacade.lineItemBreakdowns$ as ReplaySubject<any>).next({ drawingBreakdowns: [], wbsBreakdowns: [] });

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    // Emit required success actions in order
    actions$.next({ type: loadTotalLaborAndTotalPriceFromLineItemSuccess.type });
    actions$.next({ type: CloseoutActionTypes.LoadLaborBreakdownSuccess });
    actions$.next({ type: loadBreakdownUsingLineItemSuccess.type });
    actions$.next({ type: CloseoutActionTypes.TotalLaborLoaded });
    actions$.next({ type: CloseoutActionTypes.FinalPricingLoaded });

    await expect(resolverPromise).resolves.toBe(true);

    expect(closeoutFacade.loadTotalLaborAndTotalPriceFromLineItem).toHaveBeenCalledWith(mockEstimateId);
    expect(closeoutFacade.loadLaborBreakdown).toHaveBeenCalledWith(mockEstimateId);
    expect(closeoutFacade.loadTotalLaborUsingLineItemData).toHaveBeenCalled();
    expect(closeoutFacade.loadFinalPricingUsingLineItemData).toHaveBeenCalled();
    expect(closeoutFacade.loadBreakdownUsingLineItemData).toHaveBeenCalled();
  });

  it('should use default values when selector data has null fields', async () => {
    // Emit null field values to cover the ?? 0 and ?? [] fallback branches
    (closeoutFacade.lineItemTotalLaborAndTotalPrice$ as ReplaySubject<any>).next({ totalLabor: null, totalPrice: null });
    (closeoutFacade.lineItemBreakdowns$ as ReplaySubject<any>).next({ drawingBreakdowns: null, wbsBreakdowns: null });

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: loadTotalLaborAndTotalPriceFromLineItemSuccess.type });
    actions$.next({ type: CloseoutActionTypes.LoadLaborBreakdownSuccess });
    actions$.next({ type: loadBreakdownUsingLineItemSuccess.type });
    actions$.next({ type: CloseoutActionTypes.TotalLaborLoaded });
    actions$.next({ type: CloseoutActionTypes.FinalPricingLoaded });

    await expect(resolverPromise).resolves.toBe(true);

    expect(closeoutFacade.loadTotalLaborUsingLineItemData).toHaveBeenCalled();
    expect(closeoutFacade.loadFinalPricingUsingLineItemData).toHaveBeenCalled();
    expect(closeoutFacade.loadBreakdownUsingLineItemData).toHaveBeenCalled();
  });

  it('should throw error when any labor load error action is emitted', async () => {
    const mockEstimateId = '12345';
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: CloseoutActionTypes.LaborLoadError,
      error: { message: 'FinalPricingResolverService: Final pricing failed to load' },
    };
    actions$.next(loadError);

    expect(closeoutFacade.loadTotalLaborAndTotalPriceFromLineItem).toHaveBeenCalledWith(mockEstimateId);
    expect(closeoutFacade.loadLaborBreakdown).toHaveBeenCalledWith(mockEstimateId);
    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith('FinalPricingResolverService: Final pricing failed to load', loadError);
  });

  it('should throw error when any final pricing load error action is emitted', async () => {
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: CloseoutActionTypes.FinalPricingLoadError,
      error: { message: 'FinalPricingResolverService: Final Pricing failed to load' },
    };
    actions$.next(loadError);

    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith('FinalPricingResolverService: Final pricing failed to load', loadError);
  });

  it('should throw error when breakdown load error action is emitted', async () => {
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: loadFinalPricingUsingLineItemFailure.type,
      error: { message: 'FinalPricingResolverService: Breakdown failed to load' },
    };
    actions$.next(loadError);

    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith('FinalPricingResolverService: Final pricing failed to load', loadError);
  });

  it('should throw error when total labor and price load error action is emitted', async () => {
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: loadTotalLaborAndTotalPriceFromLineItemFailure.type,
      error: { message: 'FinalPricingResolverService: Total Labor and Price failed to load' },
    };
    actions$.next(loadError);

    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith('FinalPricingResolverService: Final pricing failed to load', loadError);
  });

  it('should throw error when labor detail load error action is emitted', async () => {
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => FinalPricingResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: CloseoutActionTypes.LoadLineItemError,
      error: { message: 'FinalPricingResolverService: Labor Detail failed to load' },
    };
    actions$.next(loadError);

    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith('FinalPricingResolverService: Final pricing failed to load', loadError);
  });
});
