import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-quantity-popup',
  templateUrl: './quantity-popup.component.html',
  styleUrls: ['./quantity-popup.component.scss'],
})
export class QuantityPopupComponent implements OnChanges {

  @Input() showQuantityPopup: boolean;
  @Output() quantitySubmitted = new EventEmitter();
  @Output() quantityCanceled = new EventEmitter();

  submitted = false;
  quantityForm: FormGroup;

  constructor(private formBuilder: FormBuilder) { }

  ngOnChanges(): void {
    this.createQuantityForm();
  }

  createQuantityForm(){
    this.quantityForm = this.formBuilder.group({
      quantity: [0,[ Validators.required, Validators.min(0)]],
    });
  }

  onSave() {
    this.submitted = true;
    if (this.quantityForm.invalid) {
      return;
    }
    this.quantitySubmitted.emit(this.quantityForm.value.quantity);
  }

  cancel() {
    this.quantityCanceled.emit(this.quantityForm.value.quantity);
  }

}




