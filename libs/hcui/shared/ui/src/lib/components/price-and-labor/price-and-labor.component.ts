import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NumberFormatPipe } from '../../pipes/number-format/number-format.pipe';
import { PriceLaborQuantity } from './../../models/price-labor-quantity';

@Component({
  selector: 'mep-price-and-labor',
  templateUrl: './price-and-labor.component.html',
  styleUrls: ['./price-and-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceAndLaborComponent implements OnInit {
  @ViewChild('priceCell') priceCell: ElementRef;
  @ViewChild('laborCell') laborCell: ElementRef;
  @ViewChild('priceUnitCell') priceUnitCell: ElementRef;
  @ViewChild('laborUnitCell') laborUnitCell: ElementRef;

  @Input() set priceLaborQuantity(value: PriceLaborQuantity) {
    this.priceLabor = { ...value };
    this.updateForm();
  }

  @Input() isPriceLaborUnitColumnVisible = true;
  @Input() currencySymbol: string;
  @Input() isTotalsCalculationsEnabled = true;
  @Input() isEditable = false;
  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  priceLabor: PriceLaborQuantity;
  priceAndLaborForm: FormGroup;

  constructor(private formBuilder: FormBuilder, private numberFormatPipe: NumberFormatPipe) {}

  ngOnInit() {
    this.priceAndLaborForm = this.formBuilder.group({
      price: new FormControl(this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2), [
        Validators.min(0),
        Validators.max(99999.0),
      ]),
      labor: new FormControl(this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3), [Validators.min(0)]),
      priceUnit: new FormControl(this.priceLabor.priceLaborUnit, [Validators.min(0.0000000000001)]),
      laborUnit: new FormControl(this.priceLabor.priceLaborUnit, [Validators.min(0.0000000000001)]),
    });

    if (!this.isEditable) {
      this.priceAndLaborForm.get('price').clearValidators();
      this.priceAndLaborForm.get('labor').clearValidators();
      this.priceAndLaborForm.get('priceUnit').clearValidators();
      this.priceAndLaborForm.get('laborUnit').clearValidators();
    }

    this.updatePriceLaborQuantity();
  }

  public get priceUnit() {
    return this.priceAndLaborForm?.get('priceUnit') || undefined;
  }
  public get laborUnit() {
    return this.priceAndLaborForm?.get('laborUnit') || undefined;
  }

  public get price() {
    return this.priceAndLaborForm?.get('price') || undefined;
  }

  public get labor() {
    return this.priceAndLaborForm?.get('labor') || undefined;
  }

  onPriceChanged(event: any) {
    if (!this.priceAndLaborForm.valid) {
      this.priceCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(
        event.target.value,
        this.priceLabor.labor.labor,
        this.priceLabor.quantity,
        this.priceLabor.priceLaborUnit
      );
      if (event.type === 'keyup' && event.key === 'Enter') {
        let formatedValue = this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2);
        this.priceAndLaborForm.get('price').setValue(formatedValue);
        this.priceCell.nativeElement.blur();
      }
    }
  }

  onLaborChanged(event: any) {
    if (!this.priceAndLaborForm.valid) {
      this.laborCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(
        this.priceLabor.price.price,
        event.target.value,
        this.priceLabor.quantity,
        this.priceLabor.priceLaborUnit
      );
      if (event.type === 'keyup' && event.key === 'Enter') {
        let formatedValue = this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3);
        this.priceAndLaborForm.get('labor').setValue(formatedValue);
        this.laborCell.nativeElement.blur();
      }
    }
  }

  onPriceUnitChanged(event: any) {
    if (event.target.value === '') {
      this.priceAndLaborForm.get('priceUnit').setValue(0);
    }
    if (!this.priceAndLaborForm.valid) {
      this.priceUnitCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(
        this.priceLabor.price.price,
        this.priceLabor.labor.labor,
        this.priceLabor.quantity,
        event.target.value
      );
      if (event.type === 'keyup' && event.key === 'Enter') {
        this.priceUnitCell.nativeElement.blur();
      }
    }
  }

  onLaborUnitChanged(event: any) {
    if (event.target.value === '') {
      this.priceAndLaborForm.get('laborUnit').setValue(0);
    }
    if (!this.priceAndLaborForm.valid) {
      this.laborUnitCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(
        this.priceLabor.price.price,
        this.priceLabor.labor.labor,
        this.priceLabor.quantity,
        event.target.value
      );
      if (event.type === 'keyup' && event.key === 'Enter') {
        this.laborUnitCell.nativeElement.blur();
      }
    }
  }

  private emitTotalPriceLaborEvent(price: any, labor: any, quantity: number, priceLaborUnit: number) {
    this.priceLabor.price.price = this.convertFormattedRepresentationToNumber(price);
    this.priceLabor.labor.labor = this.convertFormattedRepresentationToNumber(labor);
    this.priceLabor.quantity = quantity;
    this.priceLabor.priceLaborUnit = priceLaborUnit;
    if (this.isTotalsCalculationsEnabled) {
      this.priceLaborQuantityEvent.emit(this.priceLabor);
    }
  }

  private updatePriceLaborQuantity() {
    this.priceLabor.price.price = this.priceLabor.price.price || 0;
    this.priceLabor.price.totalPrice = this.priceLabor.price.totalPrice || 0;
    this.priceLabor.labor.labor = this.priceLabor.labor.labor || 0;
    this.priceLabor.labor.totalLabor = this.priceLabor.labor.totalLabor || 0;
    this.priceLabor.priceLaborUnit = this.priceLabor.priceLaborUnit || 0;
  }

  onEndPriceEditing() {
    if (!this.priceAndLaborForm.valid) {
      this.priceCell.nativeElement.focus();
    } else {
      let formatedValue = this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2);
      this.priceAndLaborForm.get('price').setValue(formatedValue);
    }
  }

  onEndLaborEditing() {
    if (!this.priceAndLaborForm.valid) {
      this.laborCell.nativeElement.focus();
    } else {
      let formatedValue = this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3);
      this.priceAndLaborForm.get('labor').setValue(formatedValue);
    }
  }

  onEndPriceUnitEditing() {
    if (!this.priceAndLaborForm.valid) {
      this.priceUnitCell.nativeElement.focus();
    }
  }
  onEndLaborUnitEditing() {
    if (!this.priceAndLaborForm.valid) {
      this.laborUnitCell.nativeElement.focus();
    }
  }
  private convertFormattedRepresentationToNumber(formattedValue: string): number {
    const valueString = formattedValue.toString().replace(/,|’/g, '');
    const valueNumber = parseFloat(valueString);
    return valueNumber;
  }

  onStartEditing(cellName: string) {
    if (this.isEditable) {
      let numberValue = this.convertFormattedRepresentationToNumber(this.priceAndLaborForm.get(cellName).value);
      this.priceAndLaborForm.get(cellName).setValue(numberValue);
    }
  }

  // The Labor field doesn't have an upper limit to trigger the validation message and
  // this function was created to allow users to enter a maximum of 10 characters in the Labor input.
  onKeyPress(event: any) {
    if (this.priceAndLaborForm.get('labor').value.toString().includes('.') || event.key === '.') {
      document.getElementById('laborId').setAttribute('maxlength', '13');
    } else {
      document.getElementById('laborId').setAttribute('maxlength', '10');
    }
  }

  updateForm() {
    if (this.priceAndLaborForm) {
      let formatedPriceValue = this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2);
      this.priceAndLaborForm.get('price').setValue(formatedPriceValue);

      let formatedLaborValue = this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3);
      this.priceAndLaborForm.get('labor').setValue(formatedLaborValue);

      this.priceAndLaborForm.get('priceUnit').setValue(this.priceLabor.priceLaborUnit);
      this.priceAndLaborForm.get('laborUnit').setValue(this.priceLabor.priceLaborUnit);
    }
  }
}
