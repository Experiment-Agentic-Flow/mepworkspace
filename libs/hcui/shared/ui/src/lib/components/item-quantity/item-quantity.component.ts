import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { TakeoffIdentifier } from '../../models/takeoff-identifier';

@Component({
  selector: 'mep-item-quantity',
  templateUrl: './item-quantity.component.html',
  styleUrls: ['./item-quantity.component.scss'],
})
export class ItemQuantityComponent implements OnInit {
  @Input()
  set quantityForm(value: FormGroup) {
    this._quantityForm = value;
  }
  get quantityForm(): FormGroup {
    return this._quantityForm;
  }
  private _quantityForm: FormGroup;

  quantityNumericRepresentation: number;
  @ViewChild('quantityInput') quantityInput: ElementRef;

  @Input() set value(value: number) {
    // HON-9107 Graphical takeoff with existing custom item: allow set/emit quantity for add-takeoff form (existing item) but not add-custom-item (new item) 
    const isIncorrectTakeoffForm = (this.takeoffMode === TakeoffMode.ExistingCustomItem && this.parentId !== TakeoffIdentifier.AddItem);
    if (value === 0 || isIncorrectTakeoffForm) return;
    this.quantityNumericRepresentation = value;
    this.quantity?.setValue(value);
  }

  @Input() submitButtonText: string;
  @Input() cancelButtonText: string;
  @Input() measureTypeTitle: string;
  @Input() parentId: TakeoffIdentifier;
  @Input() forceReadonly = false;
  @Input() measureTypeDisabled = false;
  @Input() showCancelButton = true;
  @Input() alwaysShowClearButton = false;
  @Input() measureType = null;
  @Input() takeoffMode: TakeoffMode;

  @Output() quantitySubmitted = new EventEmitter();
  @Output() quantityEdited = new EventEmitter();
  @Output() cancelFormEvent = new EventEmitter();
  @Output() quantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit() {
    this.quantityForm = this.formBuilder.group({
      quantity: [this.quantityNumericRepresentation, [Validators.min(-9999999999.999), Validators.max(9999999999.999)]],
    });
  }

  onMeasureTypeChanged(measureType) {
    this.measureTypeChanged.emit(measureType);
  }

  onFormSubmit() {
    this.quantity.setValue(this.quantityNumericRepresentation);

    if (this.quantityForm.valid) {
      this.quantitySubmitted.emit(this.quantityForm.value.quantity);
      this.quantityForm.reset();
      this.quantityNumericRepresentation = undefined;
      this.quantity.setValue(this.quantityNumericRepresentation);
    }
  }

  emitValue() {
    if (this.quantityForm.valid) {
      if (this.quantity.value) {
        this.quantityEdited.emit(this.quantityNumericRepresentation);
      } else {
        this.quantityEdited.emit(0);
      }
    }
  }

  onValueChanged(event) {
    if (event.value === null && event.previousValue) {
      this.quantity.setValue(undefined);
    }
    this.quantityNumericRepresentation = event.value;

    // This is to stop expression changed error
    if (event.value || event.previousValue) {
      this.emitValue();
    }
  }

  cancelForm() {
    this.quantityForm.reset();
    this.quantityNumericRepresentation = undefined;
    this.cancelFormEvent.emit();
  }

  clearQuantityInput(emitClearEvent = true) {
    this.quantityForm.reset();
    this.quantityEdited.emit(0);
    if (emitClearEvent) {
      this.quantityCleared.emit();
    }
    this.quantityNumericRepresentation = undefined;
  }

  public get quantity() {
    return this.quantityForm?.get('quantity') || undefined;
  }
}
