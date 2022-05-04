import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { DxNumberBoxComponent } from 'devextreme-angular';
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

  @ViewChild('quantityInput') quantityInput: DxNumberBoxComponent;

  @Input() set value(value: number) {
    // This setter has too much logic. Ticket raised: https://jira.trimble.tools/browse/HON-10950
    // Graphical takeoff custom items: TakeoffAddItemComponent and TakeoffAddCustomItemComponent are both in the DOM. Ensure we set/emit quantity for the correct parent takeoff form.
    const isIncorrectTakeoffForm =
      (this.takeoffMode === TakeoffMode.ExistingCustomItem && this.parentId !== TakeoffIdentifier.AddItem) ||
      (this.takeoffMode === TakeoffMode.NewCustomItem && this.parentId === TakeoffIdentifier.AddItem);
    if (isIncorrectTakeoffForm) {
      return;
    }
    this.quantityNumericRepresentation = value;
    this.quantity?.setValue(value);
  }

  @Input() measureTypeTitle: string;
  @Input() parentId: TakeoffIdentifier;
  @Input() forceReadonly = false;
  @Input() measureTypeDisabled = false;
  @Input() alwaysShowClearButton = false;
  @Input() measureType = null;
  @Input() takeoffMode: TakeoffMode;
  @Input() allowZeroQuantity = true;

  @Output() quantityEdited = new EventEmitter();
  @Output() quantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  public get quantity() {
    return this.quantityForm?.get('quantity') || undefined;
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.quantityForm = this.formBuilder.group({
      quantity: [
        this.quantityNumericRepresentation,
        [Validators.min(-9999999999.999), Validators.max(9999999999.999), this.notEqualsZeroValidation.bind(this)],
      ],
    });
  }

  onMeasureTypeChanged(measureType) {
    this.measureTypeChanged.emit(measureType);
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

  onValueChanged(e) {
    if ((e.value === null && e.previousValue) || (e.value === 0 && !e.previousValue && !e.event)) {
      this.quantity.setValue(undefined);
    }
    this.quantityNumericRepresentation = e.value;

    if (e.event) {
      this.emitValue();
    }
    this.isDisabledQuantity();
  }

  setFocus() {
    this.quantityInput.instance.focus();
  }

  resetForm() {
    this.quantityForm.reset();
    this.quantityNumericRepresentation = undefined;
  }

  onClearButtonClicked() {
    this.clearQuantityInput();
  }

  clearQuantityInput(emitClearEvent = true) {
    this.quantityForm.reset();
    this.quantityEdited.emit(0);
    if (emitClearEvent) {
      this.quantityCleared.emit();
    }
    this.quantityNumericRepresentation = undefined;
  }

  notEqualsZeroValidation(control: AbstractControl) {
    return control.value === 0 && !this.allowZeroQuantity ? { equalsZero: true } : null;
  }

  private isDisabledQuantity() {
    if(this.forceReadonly) {
      this.disableInput('quantity');
    }
  }

  private disableInput(inputName: string) {
    this.quantityForm?.controls[inputName].disable();
  }
}
