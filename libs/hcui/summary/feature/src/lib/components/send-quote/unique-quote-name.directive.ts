import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from '@angular/forms';
import { Injectable, Directive, forwardRef, Input, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, of, ReplaySubject, Subject } from 'rxjs';
import { debounceTime, delay, map, mapTo, switchMap, switchMapTo, takeWhile, tap } from 'rxjs/operators';
import { EstimateLineItemSummaryService, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '../../application-services/state.service';

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[uniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorDirective),
      multi: true,
    },
  ],
})
@Injectable()
export class UniqueQuoteNameValidatorDirective implements AsyncValidator, OnDestroy {
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') subjectParam: any;

  alive = true;
  alreadyExists: string = null;
  pricedItems;
  estimate: Estimate;
  
  constructor(
    private summaryFacade: SummaryFacade,
    stateService: StateService,
    private lineItemSummaryService: EstimateLineItemSummaryService
  ) {
    this.summaryFacade.summary$.pipe(takeWhile(() => this.alive)).subscribe((x) => {
      this.pricedItems = x.pricedItems;
    });

    stateService.selectedEstimate$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimate) => (this.estimate = estimate));
  }
  validate(control: AbstractControl) {
    // NEW way, using API
    if (this.estimate.version >= 2) {
      return of({ nonUniqueName: true }).pipe(
        delay(200),
        switchMap((validationFailureResult) => {
          return this.lineItemSummaryService.isQuoteNameUnique(this.estimate.id, control.value).pipe(
            map(isNameUnique => isNameUnique ? null : validationFailureResult)
          );
        })
      );
    } else {
      // OLD way, using state
      const spySubject = this.subjectParam;
      this.alreadyExists = null;
      this.pricedItems.forEach((y) => {
        if (y.vendorQuotes) {
          y.vendorQuotes.forEach((z) => {
            if (z) {
              if (spySubject && z.subject === spySubject.value) {
                this.alreadyExists = 'yes';
              }
            }
          });
        }
      });

      return of(this.alreadyExists ? { nonUniqueName: true } : null);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
