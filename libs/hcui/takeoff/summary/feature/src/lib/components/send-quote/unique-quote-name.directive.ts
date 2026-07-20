import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from '@angular/forms';
import { Injectable, Directive, forwardRef, Input, OnDestroy } from '@angular/core';
import { delay, filter, map, switchMap, takeWhile } from 'rxjs/operators';
import { EstimateLineItemSummaryService, StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { of } from 'rxjs';

@Directive({
  selector: '[mepUniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorDirective),
      multi: true,
    },
  ],
  standalone: false,
})
@Injectable()
export class UniqueQuoteNameValidatorDirective implements AsyncValidator, OnDestroy {
  // eslint-disable-next-line @angular-eslint/no-input-rename
  @Input('mepUniqueQuoteName') subjectParam: any;

  alive = true;
  alreadyExists: string = null;
  estimate: Estimate;

  constructor(
    stateService: StateService,
    private lineItemSummaryService: EstimateLineItemSummaryService
  ) {
    stateService.selectedEstimate$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimate) => (this.estimate = estimate));
  }
  validate(control: AbstractControl) {
    return of({ nonUniqueName: true }).pipe(
      filter(() => !!control.value?.trim()),
      delay(500),
      switchMap((validationFailureResult) => {
        return this.lineItemSummaryService
          .quoteExists(this.estimate.id, control.value)
          .pipe(map((quoteExists) => (quoteExists ? validationFailureResult : null)));
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
