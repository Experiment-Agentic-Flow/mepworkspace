import { Directive, forwardRef, Input } from '@angular/core';
import { AbstractControl, AsyncValidator, NG_ASYNC_VALIDATORS } from '@angular/forms';
import { isObservable, Observable, of } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';

@Directive({
  selector: '[mepUniqueItemName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueItemNameDirective),
      multi: true,
    },
  ],
  standalone: false,
})
export class UniqueItemNameDirective implements AsyncValidator {
  @Input('mepUniqueItemName') originalItemName: string;
  @Input('sourceListToCompare') sourceList$: Observable<any[]>;
  @Input('sourceListFieldName') sourceField: string = 'name';
  @Input('ignoreInitialItemName') ignoreInitialName: boolean = false;

  constructor() {}

  validate(control: AbstractControl) {
    if (
      !control.value ||
      (!this.ignoreInitialName && control.value === this.originalItemName) ||
      !isObservable(this.sourceList$) ||
      !this.sourceField
    ) {
      return of(null);
    }

    const controlValue = control.value.trim().toLowerCase();
    return this.sourceList$.pipe(
      take(1),
      map((list) => list.filter((item) => item[this.sourceField]?.trim().toLowerCase() === controlValue).length > 0),
      map((doesExist: boolean) => (doesExist ? { duplicateName: true } : null)),
      catchError(() => null)
    );
  }
}
