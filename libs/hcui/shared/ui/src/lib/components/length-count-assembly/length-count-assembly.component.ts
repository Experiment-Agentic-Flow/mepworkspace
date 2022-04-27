import { Component, Input, OnInit, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-length-count-assembly',
  templateUrl: './length-count-assembly.component.html',
  styleUrls: ['./length-count-assembly.component.scss'],
})
export class LengthCountAssemblyComponent implements OnInit {
  @Input() isImperialMeasurement: boolean;
  @Input() isDrawingItems: boolean;
  @Input() assemblyType: AssemblyType;
  @Input() set lengthValue(value: number) {
    this.lengthNumericRepresentation = value !== 0 ? value : null;
    this.length?.setValue(value);
    // this.isDrawingItems = value > 0 ?? true;
  }

  @Input() set countValue(value: number) {
    this.countNumericRepresentation = value !== 0 ? value : null;
    this.count?.setValue(value);
    // this.isDrawingItems = value > 0 ?? true;
  }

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

  @Output() countEdited = new EventEmitter();
  @Output() lengthEdited = new EventEmitter();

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
      length: [{ value: this.lengthNumericRepresentation, disabled: !this.isWithLengthItems || this. isDrawingItems}, validators],
      count: [{ value: this.countNumericRepresentation, disabled: !this.isWithCountItems || this. isDrawingItems }, validators],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) {
      return;
    }

    if (changes.assemblyType) {
      this.updateVisibilityForLengthAndCount(changes.assemblyType.currentValue);
    }
    this.isDisabledLengthAndCount();
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  resetForm() {
    this.lengthCountForm.reset();
    this.lengthNumericRepresentation = undefined;
    this.countNumericRepresentation = undefined;
  }

  onCountValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.count.setValue(undefined);
    }
    this.countNumericRepresentation = e.value;

    this.countEdited.emit(this.countNumericRepresentation);
  }

  onLengthValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.length.setValue(undefined);
    }
    this.lengthNumericRepresentation = e.value;

    this.lengthEdited.emit(this.lengthNumericRepresentation);
  }

  private updateVisibilityForLengthAndCount(assemblyType) {
    this.isWithCountItems = assemblyType === AssemblyType.LengthAndCount || assemblyType === AssemblyType.Count;
    this.isWithLengthItems = assemblyType === AssemblyType.LengthAndCount || assemblyType === AssemblyType.Length;

    if(this.isWithCountItems) {
      this.enableInput('count');
    } else {
      this.disableInput('count');
      this.countEdited.emit(undefined);
    }

    if(this.isWithLengthItems && !this. isDrawingItems) {
      this.enableInput('length');
    } else {
      this.disableInput('length');
      this.lengthEdited.emit(undefined);
    }
  }

  private isDisabledLengthAndCount() {
    if(this. isDrawingItems) {
      this.disableInput('count');
      this.disableInput('length');
    }
  }

  private enableInput(inputName: string) {
    this.lengthCountForm?.controls[inputName].enable();
  }

  private disableInput(inputName: string) {
    this.lengthCountForm?.controls[inputName].disable();
  }
}
