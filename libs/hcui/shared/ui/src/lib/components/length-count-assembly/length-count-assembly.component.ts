import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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

  @Output() countEdited = new EventEmitter();
  @Output() lengthEdited = new EventEmitter();
  @Output() countCleared = new EventEmitter();
  @Output() lengthCleared = new EventEmitter();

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
      length: [this.lengthNumericRepresentation, validators],
      count: [this.countNumericRepresentation, validators],
    });
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 ? { equalsZero: true } : null;
  }

  emitValue() {
    if (this.lengthCountForm.valid) {
      if (this.count.disabled && this.length.value) {
        this.lengthEdited.emit(this.lengthNumericRepresentation);
      } else if (this.length.disabled && this.count.value) {
        this.countEdited.emit(this.countNumericRepresentation);
      } else if (this.count.value && this.length.value) {
        this.countEdited.emit(this.countNumericRepresentation);
        this.lengthEdited.emit(this.lengthNumericRepresentation);
      } else {
        this.countEdited.emit(0);
        this.lengthEdited.emit(0);
      }
    }
  }

  onCountValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.count.setValue(undefined);
    }
    this.countNumericRepresentation = e.value;

    if (e.event) {
      this.emitValue();
    }
  }

  onLengthValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.length.setValue(undefined);
    }
    this.lengthNumericRepresentation = e.value;
    
    if (e.event) {
      this.emitValue();
    }
  }

  onCountClearButtonClicked() {
    this.clearCountInput();
  }

  onLengthClearButtonClicked() {
    this.clearLengthInput();
  }

  clearLengthInput(emitClearEvent = true) {
    this.lengthEdited.emit(0);
    if (emitClearEvent) {
      this.lengthCleared.emit();
    }
    this.lengthNumericRepresentation = undefined;
  }

  clearCountInput(emitClearEvent = true) {
    this.countEdited.emit(0);
    if (emitClearEvent) {
      this.countCleared.emit();
    }
    this.countNumericRepresentation = undefined;
  }
}
