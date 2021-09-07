import { AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators } from "@angular/forms";

// export function emailChipsValidator(): ValidatorFn {
//     return (control: AbstractControl): ValidationErrors | null => {
//         const contactsFromSelectedChips = ((control && control.value) || []) as any[];
//         const hasInvalidChips = contactsFromSelectedChips.some((email) => !hasValidEmail(email));
    
//         return hasInvalidChips ? { invalidChips: true } : null;
//     };
// }

export function hasValidEmail(email): boolean {
    if (!email || email.trim().length === 0) {
      return false;
    }
    const emailFormControl = new FormControl(email, Validators.email);
    if (emailFormControl.errors !== null) {
      return false;
    }
    return true;
  }

export function emailChipsValidator(control: AbstractControl) {
    const emailsFromSelectedChips = ((control && control.value) || []) as any[];
    const hasInvalidChips = emailsFromSelectedChips.some((email) => !hasValidEmail(email));

    return hasInvalidChips ? { invalidChips: true } : null;
  }