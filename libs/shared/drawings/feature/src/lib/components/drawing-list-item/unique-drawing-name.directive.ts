import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from "@angular/forms";
import { Directive, forwardRef, Input } from "@angular/core";
import { of } from "rxjs";
import { catchError, map, take,  } from "rxjs/operators";
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Directive({
    selector: '[mepUniqueDrawingName]',
    providers: [
      {
        provide: NG_ASYNC_VALIDATORS,
        useExisting: forwardRef(() => UniqueDrawingNameValidatorDirective),
        multi: true
      }
    ]
  })

  export class UniqueDrawingNameValidatorDirective implements AsyncValidator {

    // eslint-disable-next-line @angular-eslint/no-input-rename
    @Input('mepUniqueDrawingName') originalName: string;
    constructor(private drawingsFacade: DrawingsFacade) {
    }

    validate(control: AbstractControl) {
      if(control.value === this.originalName) return of(null);

      return this.drawingsFacade.allDrawings$.pipe(
        take(1),
        map(drawings => drawings.filter(x=> x.name === control.value).length >= 1),
        map(alreadyExists => (alreadyExists ? { uniqueName: true } : null)),
        catchError(() => null)
      );
    }
  }
