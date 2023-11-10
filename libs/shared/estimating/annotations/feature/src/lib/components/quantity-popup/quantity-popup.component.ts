import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-quantity-popup',
  templateUrl: './quantity-popup.component.html',
  styleUrls: ['./quantity-popup.component.scss'],
})
export class QuantityPopupComponent implements OnChanges {
  @Input() showQuantityPopup: boolean;
  @Input() previousQuantity: number;
  @Output() quantitySubmitted = new EventEmitter();
  @Output() quantityCanceled = new EventEmitter();

  submitted = false;
  quantityForm: FormGroup;
  alive = true;
  annotationLengthUom$ = this.stateService.selectedDrawing$.pipe(
    map((activeDrawing) => activeDrawing?.scale?.drawingUoM?.abbreviation)
  );

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {}

  ngOnChanges(): void {
    this.submitted = false;
    this.createQuantityForm();
  }

  createQuantityForm() {
    this.quantityForm = this.formBuilder.group({
      quantity: [null, [Validators.required, Validators.min(0.25)]],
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

  onShown(e: any) {
    e.component.content().querySelector('input').focus();
  }
}
