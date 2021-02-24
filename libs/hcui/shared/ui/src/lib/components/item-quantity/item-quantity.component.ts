import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-item-quantity',
  templateUrl: './item-quantity.component.html',
  styleUrls: ['./item-quantity.component.scss']
})
export class ItemQuantityComponent implements OnInit, OnChanges {
  quantityForm: FormGroup;
  quantityNumericRepresentation: number;

  @ViewChild('quantityInput') quantityInput: ElementRef;

  @Input() set value(value:number) {
    this.quantityNumericRepresentation = value;
    this.quantity?.setValue(this.decimalPipe.transform(this.quantityNumericRepresentation, '1.1-2'));
  }

  isQuantityReadonly = false;
  @Input() submitButtonText: string;
  @Input() cancelButtonText: string;
  @Input() forceReadonly = false;
  @Input() showCancelButton = true;
  @Input() alwaysShowClearButton = false;
  @Input() measureType = null;

  @Output() quantitySubmitted = new EventEmitter();
  @Output() quantityEdited = new EventEmitter();
  @Output() cancelFormEvent = new EventEmitter();
  @Output() quantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  constructor(private formBuilder: FormBuilder, private decimalPipe: DecimalPipe) {}

  ngOnInit() {
    this.quantityForm = this.formBuilder.group({
      quantity: [this.quantityNumericRepresentation, [Validators.min(-9999999999.999), Validators.max(9999999999.999)]]
    });
  }

  public ngOnChanges(changes: SimpleChanges){
    if (changes?.value?.currentValue > 0) {
      this.isQuantityReadonly = true;
    }
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
  }

  // this is used in order to update the create model when the user is done editing
  onFormSubmit() {
    this.quantity.setValue(this.quantityNumericRepresentation);

    if (this.quantityForm.valid) {
      this.quantitySubmitted.emit(this.quantityForm.value.quantity);
    }

    this.clearQuantityInput();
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
    this.cancelFormEvent.emit();
    this.clearQuantityInput();
    this.isQuantityReadonly = false;
  }

  clearQuantityInput() {
    this.quantityForm.reset();
    this.quantityEdited.emit(0);
    this.isQuantityReadonly = false;
    this.quantityCleared.emit();
  }

  onlyNumbers(event) {
    const allowed = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ',', '-'];
    if (!allowed.includes(event.key)) {
      event.preventDefault();
    }
  }

  formatQuantity() {
    this.quantityNumericRepresentation = this.convertFormattedRepresentationToNumber(this.quantity.value);

    if (isNaN(this.quantityNumericRepresentation)) {
      this.quantityNumericRepresentation = undefined;
    }

    if (!this.quantity.errors) {
      //TODO: find how to localize this for other regions, using any other locale apart from en-US doesn't seem to work
      this.quantity.setValue(this.decimalPipe.transform(this.quantityNumericRepresentation, '1.1-2'));
    }

    //when field is reset
    if (!this.quantity.value) {
      this.clearQuantityInput();
    }
  }

  // this will eventually need to work for different locales, right now it's working only for en-US
  private convertFormattedRepresentationToNumber(formattedQuantity: string): number {
    const priceString: string = (formattedQuantity || '').replace(/,/g, '');

    return Number.parseFloat(priceString);
  }

  public get quantity() {
    return this.quantityForm?.get('quantity') || undefined;
  }
}
