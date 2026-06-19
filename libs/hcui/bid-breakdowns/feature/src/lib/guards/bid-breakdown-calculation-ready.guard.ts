import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { filter, first, map } from 'rxjs/operators';

export const BidBreakdownCalculationReadyGuard: CanActivateFn = () => {
  const facade = inject(BidBreakdownFacade);

  return toObservable(facade.calculationStatus).pipe(
    filter((status) => status !== null && status !== 'PendingCalculation' && status !== 'Waiting'),
    map(() => true),
    first()
  );
};
