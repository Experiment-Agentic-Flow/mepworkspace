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
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') subjectParam: any;

  alive = true;
  constructor(private stateService: StateService) {

  }


  validate(control: AbstractControl) {
    const spySubject = this.subjectParam;
    console.log('spySubject: ' + spySubject);
    this.alreadyExists = null;
    this.stateService.summary$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      x.pricedItems.forEach(y => {
        y.vendorQuotes.forEach(z => {
          if (z) {
            if (z.subject === spySubject.value) {
              this.alreadyExists = 'yes';
              console.log('this.alreadyExists: ' + this.alreadyExists);
            }
          }
        })
      });
    }
    );
    return of(this.alreadyExists ? { uniqueName: true } : null)
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
