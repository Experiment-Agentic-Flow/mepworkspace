import { AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators } from "@angular/forms";

export function emailChipsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const contactsFromSelectedChips = ((control && control.value) || []) as any[];
        const hasInvalidChips = contactsFromSelectedChips.some((email) => !this.hasValidEmail(email));
    
        return hasInvalidChips ? { invalidChips: true } : null;
    };
}

export function hasValidEmail(item): boolean {
    if (item == null || item.name.trim().length === 0) {
      return false;
    }
    const emailFormControl = new FormControl(item.name, Validators.email);
    if (emailFormControl.errors !== null) {
      return false;
    }
    return true;
  }

export function chipsValidator(control: AbstractControl) {
    const contactsFromSelectedChips = ((control && control.value) || []) as any[];
    const hasInvalidChips = contactsFromSelectedChips.some((email) => !this.hasValidEmail(email));

    return hasInvalidChips ? { invalidChips: true } : null;
  }