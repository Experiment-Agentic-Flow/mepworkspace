import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';
import { firstValueFrom } from 'rxjs';
import { BidBreakdownCalculationReadyGuard } from './bid-breakdown-calculation-ready.guard';

describe('BidBreakdownCalculationReadyGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => BidBreakdownCalculationReadyGuard(...guardParameters));

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should allow activation when calculation status is already terminal', async () => {
    // Arrange
    const facade = MockService(BidBreakdownFacade, {
      calculationStatus: signal('CompletedCalculation'),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: BidBreakdownFacade, useValue: facade }],
    });

    // Act
    const result = await firstValueFrom(executeGuard({} as any, {} as any) as any);

    // Assert
    expect(result).toBe(true);
  });

  it('should wait while status is pending and then allow activation when terminal', async () => {
    // Arrange
    const status = signal<'PendingCalculation' | 'CompletedCalculation'>('PendingCalculation');
    const facade = MockService(BidBreakdownFacade, {
      calculationStatus: status,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: BidBreakdownFacade, useValue: facade }],
    });

    const resultPromise = firstValueFrom(executeGuard({} as any, {} as any) as any);

    // Act
    status.set('CompletedCalculation');

    // Assert
    await expect(resultPromise).resolves.toBe(true);
  });
});
