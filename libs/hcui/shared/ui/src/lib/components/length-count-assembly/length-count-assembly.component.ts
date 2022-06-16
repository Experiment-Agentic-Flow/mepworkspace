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
  @Input() forceReadonly = false;
  @Input() alwaysShowClearButton = false;
  @Input() assemblyType: AssemblyType;
  @Input() set lengthValue(value: number) {
    this.lengthNumericRepresentation = value !== 0 ? value : null;
    if (value != null) {
      this.length?.setValue(value);
    }
  }

  @Input() set countValue(value: number) {
    this.countNumericRepresentation = value !== 0 ? value : null;
    if (value != null) {
      this.count?.setValue(value);
    }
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
  @Output() quantitiesCleared = new EventEmitter();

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

    if (changes.assemblyType?.currentValue) {
      this.updateVisibilityForLengthAndCount(changes.assemblyType.currentValue);
    }
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  resetForm() {
    switch (this.assemblyType) {
      case AssemblyType.Count:
        this.count?.reset();
        this.countNumericRepresentation = undefined;
        break;
      case AssemblyType.Length:
        this.length?.reset();
        this.lengthNumericRepresentation = undefined;
        break;
      case AssemblyType.LengthAndCount:
        this.count?.reset();
        this.length?.reset();
        this.lengthNumericRepresentation = undefined;
        this.countNumericRepresentation = undefined;
        break;
    }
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

  onClearButtonClicked(){
    this.resetForm();
    this.quantitiesCleared.emit();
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

    if(this.isWithLengthItems) {
      this.enableInput('length');
    } else {
      this.disableInput('length');
      this.lengthEdited.emit(undefined);
    }
  }

  private enableInput(inputName: string) {
    this.lengthCountForm?.controls[inputName].enable();
  }

  private disableInput(inputName: string) {
    this.lengthCountForm?.controls[inputName].disable();
  }
}
