import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-item-quantity',
  templateUrl: './item-quantity.component.html',
  styleUrls: ['./item-quantity.component.scss'],
})
export class ItemQuantityComponent implements OnInit {
  quantityForm: FormGroup;
  quantityNumericRepresentation: number;
  isQuantityInputFocused = false;
  @ViewChild('quantityInput') quantityInput: ElementRef;

  @Input() set value(value: number) {
    if (value === 0) return;

    this.quantityNumericRepresentation = value;
    if (!this.isQuantityInputFocused) {
      this.quantity?.setValue(this.localizeNumber(this.quantityNumericRepresentation, 2, 2));
    } else {
      this.quantity?.setValue(value);
    }
  }

  @Input() submitButtonText: string;
  @Input() cancelButtonText: string;
  @Input() measureTypeTitle: string;
  @Input() parentId: string;
  @Input() forceReadonly = false;
  @Input() isMeasureTypeDisabled = false;
  @Input() showCancelButton = true;
  @Input() alwaysShowClearButton = false;
  @Input() measureType = null;

  @Output() quantitySubmitted = new EventEmitter();
  @Output() quantityEdited = new EventEmitter();
  @Output() cancelFormEvent = new EventEmitter();
  @Output() quantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  constructor(private formBuilder: FormBuilder, private translocoLocaleService: TranslocoLocaleService) { }

  ngOnInit() {
    this.quantityForm = this.formBuilder.group({
      quantity: [this.quantityNumericRepresentation, [Validators.min(-9999999999.999), Validators.max(9999999999.999)]],
    });
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
  }

  // this is used in order to update the create model when the user is done editing
  onFormSubmit() {
    this.quantity.setValue(this.quantityNumericRepresentation);

    if (this.quantityForm.valid) {
      this.quantitySubmitted.emit(this.quantityForm.value.quantity);
      this.quantityForm.reset();
      this.quantityNumericRepresentation = undefined;
    }
  }

  // this is used to send intermediate values when the user types in order to update the pricing section on the fly
  emitCurrentQuantity() {
    if (this.quantityForm.valid) {
      if (this.quantity.value) {
        this.quantityNumericRepresentation = this.convertFormattedRepresentationToNumber(this.quantity.value);
        this.quantityEdited.emit(this.quantityNumericRepresentation);
      } else {
        this.quantityEdited.emit(0);
      }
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

  onlyNumbers(event) {
    const allowed = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ',', '-'];
    if (!allowed.includes(event.key)) {
      event.preventDefault();
    }
  }

  onClickFormatQuantity() {
    this.quantity.setValue(this.quantityNumericRepresentation);
  }

  formatQuantity() {
    this.quantityNumericRepresentation = this.convertFormattedRepresentationToNumber(this.quantity.value);

    if (isNaN(this.quantityNumericRepresentation)) {
      this.quantityNumericRepresentation = undefined;
    }

    if (!this.quantity.errors && this.quantityNumericRepresentation !== undefined) {
      const quantityFormated = this.localizeNumber(this.quantityNumericRepresentation, 2, 2);
      this.quantity.setValue(quantityFormated);
    }

    //when field is reset
    if (!this.quantity.value) {
      this.clearQuantityInput();
    }
  }

  onQuantityFocusChanged = (isFocused) => {
    this.isQuantityInputFocused = isFocused;
  }

  private localizeNumber = (value: any, minimumFractionDigits: number, maximumFractionDigits) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  private convertFormattedRepresentationToNumber(formattedQuantity: string): number {
    let priceString: string = (formattedQuantity || '').toString().replace(/,/g, '');
    priceString = priceString.toString().replace(/'/g, '');
    return Number.parseFloat(priceString);
  }

  public get quantity() {
    return this.quantityForm?.get('quantity') || undefined;
  }
}
