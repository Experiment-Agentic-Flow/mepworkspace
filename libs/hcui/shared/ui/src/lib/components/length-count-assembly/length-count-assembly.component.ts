import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-length-count-assembly',
  templateUrl: './length-count-assembly.component.html',
  styleUrls: ['./length-count-assembly.component.scss']
})
export class LengthCountAssemblyComponent implements OnInit {

  @Input() isImperialMeasurement: boolean;

  set lengthCountForm(value: FormGroup) {
    this._lengthCountForm = value;
  }
  get lengthCountForm(): FormGroup {
    return this._lengthCountForm;
  }
  private _lengthCountForm: FormGroup;
  lengthNumericRepresentation: number;
  countNumericRepresentation: number;

  public get length() {
    return this.lengthCountForm?.get('length') || undefined;
  }

  public get count() {
    return this.lengthCountForm?.get('count') || undefined;
  }

  @Input() set lengthValue(value: number) {
    this.lengthNumericRepresentation = value;
    this.length?.setValue(value);
  }

  @Input() set countValue(value: number) {
    this.countNumericRepresentation = value;
    this.count?.setValue(value);
  }
  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    const validators = [
      Validators.min(-9999999999.999),
      Validators.max(9999999999.999),
      this.notEqualsZeroValidation.bind(this),
    ];

    this.lengthCountForm = this.formBuilder.group({
      length: [this.lengthNumericRepresentation, validators],
      count: [this.countNumericRepresentation, validators],
    });
  }

  onLengthValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.length.setValue(undefined);
    }
    this.lengthNumericRepresentation = e.value;
  }

  onCountValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.count.setValue(undefined);
    }
    this.countNumericRepresentation = e.value;
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  resetForm() {
    this.lengthCountForm.reset();
    this.lengthNumericRepresentation = undefined;
    this.countNumericRepresentation = undefined;
  }
}
