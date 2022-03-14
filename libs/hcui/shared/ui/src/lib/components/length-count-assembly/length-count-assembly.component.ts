import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssemblyType, EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-length-count-assembly',
  templateUrl: './length-count-assembly.component.html',
  styleUrls: ['./length-count-assembly.component.scss'],
})
export class LengthCountAssemblyComponent implements OnInit {
  @Input() isImperialMeasurement: boolean;
  @Input() assemblyType: AssemblyType;

  set lengthCountForm(value: FormGroup) {
    this._lengthCountForm = value;
  }
  get lengthCountForm(): FormGroup {
    return this._lengthCountForm;
  }
  private _lengthCountForm: FormGroup;
  lengthNumericRepresentation: number;
  countNumericRepresentation: number;
  isWithLengthItems: boolean;
  isWithCountItems: boolean;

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
      length: [{ value: this.lengthNumericRepresentation, disabled: !this.isWithLengthItems }, validators],
      count: [{ value: this.countNumericRepresentation, disabled: !this.isWithCountItems }, validators],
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

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) {
      return;
    }

    if (changes.assemblyType) {
      this.updateVisibilityForLengthAndCounth(changes.assemblyType.currentValue);
    }
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  resetForm() {
    this.lengthCountForm.reset();
    this.lengthNumericRepresentation = undefined;
    this.countNumericRepresentation = undefined;
  }

  private updateVisibilityForLengthAndCounth(assemblyType) {
    this.isWithCountItems = assemblyType === AssemblyType.LengthAndCount || assemblyType === AssemblyType.Count;
    this.isWithLengthItems = assemblyType === AssemblyType.LengthAndCount || assemblyType === AssemblyType.Length;
  }
}
