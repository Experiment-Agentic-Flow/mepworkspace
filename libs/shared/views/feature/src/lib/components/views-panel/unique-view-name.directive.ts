import { AsyncValidator, AbstractControl, ValidationErrors, FormGroup, AsyncValidatorFn } from "@angular/forms";
import { Injectable, Input } from "@angular/core";
import { Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { ViewsService } from "libs/shared/views/data-access/src/lib/services/views.service";
import { View } from '@hcworkspace/shared/views/model';

@Injectable({ providedIn: 'root' })
export class UniqueViewNameValidator implements AsyncValidator {
    @Input() drawingId: string;
    // @Input() saveViewForm: FormGroup;
    constructor(private viewsService: ViewsService) {}
    // constructor(private viewsService: ViewsService, private view: View) {}

    validate(
        control: AbstractControl
    ): Observable<ValidationErrors | null> {
        // const viewName = control.get('name');
        // const drawingId = control.get('drawingId');
        console.log(this.drawingId)
        console.log(control.value)
        // console.log(this.view.drawingId)

        ////Error if control.value == null otherwise always starts with error message
        return this.viewsService.getViewNameExists('4e887755-819c-4e6d-a6e1-032d538e3e14', control.value).pipe(
            map(viewExists => (viewExists ? { duplicate: true } : null)),
            catchError(() => of(null))
          );

    }
}

        // this.viewsService.getViewNameExists('test', 'test').subscribe(value => {
        //     console.log(value);
        //     if (!control.value || value) {
        //         control.setErrors({duplicate: true});
        //         return false;
        //     }
        //     control.setErrors(null);
        //     return true;
        // });

// export function UniqueViewNameValidator(drawingId: string): AsyncValidatorFn {
//     return(control: AbstractControl): Observable<ValidationErrors> => {
//         return this.viewsService.getViewNameExists('test', 'test').pipe(
//             map(viewExists => (viewExists ? { duplicate: true } : null)),
//                 catchError(() => of(null))
//             );
//     }