import { AbstractControl, ValidationErrors } from '@angular/forms';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable } from 'rxjs';

export interface DrawingsRenameReviewGridExtensionMethods extends MEPExtensionMethods {
  checkIfNameAndNumberIsUnique?: (
    drawingName: AbstractControl,
    drawingNumber: AbstractControl
  ) => Observable<ValidationErrors | null>;
  saveNewDrawingNameAndNumber?: (cell: any, newDrawingName: string, newNumberText: string) => void;
}
