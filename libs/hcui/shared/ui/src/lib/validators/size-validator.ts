import { ValidationErrors, FormGroup, ValidatorFn } from "@angular/forms";

export const sizeValidator: ValidatorFn = (
  control: FormGroup
): ValidationErrors | null => {
  const sizeOne = control.get("sizeOne").value;
  const sizeTwo = control.get("sizeTwo").value;
  const sizeThree = control.get("sizeThree").value;
  
  if((sizeTwo || sizeThree) && !sizeOne) {
    return { sizeFormatError: true };
  }
  if(sizeThree && !sizeTwo) {
    return { sizeFormatError: true };
  }
  return null;
};