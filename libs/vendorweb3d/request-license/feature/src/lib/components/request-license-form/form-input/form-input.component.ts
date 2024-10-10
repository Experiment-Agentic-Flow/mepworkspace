import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'mep-form-input',
  templateUrl: './form-input.component.html',
  styleUrl: './form-input.component.scss',
})
export class FormInputComponent {
  @Input() formControl: FormControl;
  @Input() controlName: string;
  @Input() label: string;
  @Input() placeholder: string;
  @Input() description?: string;
}
