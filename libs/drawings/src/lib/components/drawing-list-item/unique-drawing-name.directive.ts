import { AsyncValidator, AbstractControl, NG_ASYNC_VALIDATORS } from "@angular/forms";
import { Injectable, Directive, forwardRef, Input } from "@angular/core";
import { Observable, of } from "rxjs";
import { catchError, map, tap, take,  } from "rxjs/operators";
import { DrawingsFacade } from "../../+state/drawings.facade";

@Directive({
// tslint:disable-next-line: directive-selector
    selector: '[uniqueDrawingName]',
    providers: [
      {
        provide: NG_ASYNC_VALIDATORS,
        useExisting: forwardRef(() => UniqueDrawingNameValidatorDirective),
        multi: true
      }
    ]
  })
  export class UniqueDrawingNameValidatorDirective implements AsyncValidator {

    // tslint:disable-next-line: no-input-rename
    @Input('uniqueDrawingName') originalName: string;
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
  