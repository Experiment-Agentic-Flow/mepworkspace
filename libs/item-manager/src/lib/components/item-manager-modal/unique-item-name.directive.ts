import { Directive, forwardRef, Input } from '@angular/core';
import { AbstractControl, AsyncValidator, NG_ASYNC_VALIDATORS } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';

@Directive({
  selector: '[uniqueItemName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueItemNameDirective),
      multi: true
    }
  ]

})
export class UniqueItemNameDirective implements AsyncValidator {
  @Input('uniqueItemName') originalItemName: string;
  @Input('sourceListToCompare') sourceList$: Observable<any>;

  constructor() { }

  validate(control: AbstractControl) {
    if(control.value === this.originalItemName) return of(null);
    return this.sourceList$.pipe(
        take(1),
        map(list => {
          console.log(list.filter(item => item.name === control.value));
          return list.filter(item => item.name === control.value).length > 0;
        }),
        map((doesExist) => doesExist ? { duplicateName: true } : null),
        catchError(() => null)
    );
  }
}
