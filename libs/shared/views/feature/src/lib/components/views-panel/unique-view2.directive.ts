import { Directive, forwardRef, Injectable, Input } from '@angular/core';
import { AbstractControl, AsyncValidator, NG_ASYNC_VALIDATORS, ValidationErrors } from '@angular/forms';
import { ViewsService } from 'libs/shared/views/data-access/src/lib/services/views.service';
import { Observable, of } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';

@Directive({
  selector: '[mepUniqueViewName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueViewNameValidator2),
      multi: true,
    },
  ],
})

@Injectable({ providedIn: 'root' })
export class UniqueViewNameValidator2 implements AsyncValidator {
  @Input('mepUniqueViewName') viewName: string;
  @Input('drawingID') drawingId: string;

  constructor(private viewsService: ViewsService) {}

  validate(
    control: AbstractControl
): Observable<ValidationErrors | null> {
    console.log(control)
    console.log(this.drawingId)
    console.log(control.value)

    return this.viewsService.getViewNameExists('4e887755-819c-4e6d-a6e1-032d538e3e14', control.value).pipe(
        map(viewExists => (viewExists ? { duplicate: true } : null)),
        catchError(() => of(null))
      );

}
}