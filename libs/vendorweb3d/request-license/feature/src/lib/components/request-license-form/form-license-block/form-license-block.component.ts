import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'mep-form-license-block',
  templateUrl: './form-license-block.component.html',
  styleUrl: './form-license-block.component.scss',
  standalone: false,
})
export class FormLicenseBlockComponent {
  @Input() formControl: FormControl;
  @Input() controlName: string;
  @Input() title: string;
  @Output() minus = new EventEmitter<string>();
  @Output() plus = new EventEmitter<string>();

  onMinus() {
    this.minus.emit(this.controlName);
  }

  onPlus() {
    this.plus.emit(this.controlName);
  }
}
