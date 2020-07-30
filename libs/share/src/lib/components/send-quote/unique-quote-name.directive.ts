import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from "@angular/forms";
import { Injectable, Directive, forwardRef, Input } from "@angular/core";
import { of } from "rxjs";
import { takeWhile, } from "rxjs/operators";
import { StateService } from '../../application-services/state.service'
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
export class UniqueQuoteNameValidatorDirective implements AsyncValidator {
  alreadyExists: string = null;
  pricedItems;
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') subjectParam: any;

  alive = true;
  
  constructor(private stateService: StateService) {
    this.stateService.summary$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.pricedItems = x.pricedItems;
    })
  }


  validate(control: AbstractControl) {
    const spySubject = this.subjectParam;
    this.alreadyExists = null;
    
    this.pricedItems.forEach(y => {
      if(y.vendorQuotes){ // Can be null, added this check to avoid breaking with null error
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

  ngOnDestroy() {
    this.alive = false;
  }
}
