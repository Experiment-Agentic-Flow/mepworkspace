import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-length-count-assembly',
  templateUrl: './length-count-assembly.component.html',
  styleUrls: ['./length-count-assembly.component.scss'],
})
export class LengthCountAssemblyComponent implements OnInit {
  @Input() isImperialMeasurement: boolean;
  @Input() isWithLengthItems: boolean;
  @Input() isWithCountItems: boolean;
  @Input() assemblyItems: EstimateLineItem[];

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

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) {
      return;
    }

    if (changes.assemblyItems) {
      this.updateVisibilityForLengthAndCounth( changes.assemblyItems.currentValue);
    }
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  private updateVisibilityForLengthAndCounth(items) {
    this.isWithCountItems = items?.some(
      (e) => e.measureType === 'Count' || e.measureType === ItemMeasureType.Count
    );
    this.isWithLengthItems = items?.some(
      (e) => e.measureType === 'Length' || e.measureType === ItemMeasureType.Length
    );
  }
}
