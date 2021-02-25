import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from "@angular/forms";
import { Injectable, Directive, forwardRef, Input, OnDestroy } from "@angular/core";
import { of } from "rxjs";
import { debounceTime, map, takeWhile, tap } from "rxjs/operators";
import { EstimateLineItemSummaryService, SummaryFacade } from "@hcworkspace/hcui/summary/data-access";
import { Estimate, EstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[uniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorDirective),
      multi: true
    }
  ]
})

@Injectable()
export class UniqueQuoteNameValidatorDirective implements AsyncValidator, OnDestroy {
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') subjectParam: any;

  alive = true;
  alreadyExists: string = null;
  pricedItems;
  estimate: Estimate;

  constructor(private summaryFacade: SummaryFacade, estimatesFacade: EstimatesFacade, private lineItemSummaryService: EstimateLineItemSummaryService) {
    this.summaryFacade.summary$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.pricedItems = x.pricedItems;
    })

    estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe(estimate =>
      this.estimate = estimate);
  }

  validate(control: AbstractControl) {
    const spySubject = this.subjectParam;
    this.alreadyExists = null;

    if (this.estimate.version >= 2) {
      // NEW way, using EstimateLineItem service
      console.log('Uniqueness check on "' + spySubject.value + '"'); //!!!
      return this.lineItemSummaryService.getQuoteByName(this.estimate.id, spySubject.value).pipe(
        debounceTime(500),
        tap(x => console.dir(x)), //!!!
        map(quote => quote ? null : { uniqueName: true } )
      )
    }
    else {
      // OLD way, using Est.Takeoff service
      this.pricedItems.forEach(y => {
        if (y.vendorQuotes) { // Can be null, added this check to avoid breaking with null error
          y.vendorQuotes.forEach(z => {
            if (z) {
              if (spySubject && z.subject === spySubject.value) {
                this.alreadyExists = 'yes';
              }
            }
          });
        }
      });

      return of(this.alreadyExists ? { uniqueName: true } : null)
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
