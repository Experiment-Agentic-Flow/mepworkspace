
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
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { NumberFormatPipe } from 'libs/hcui/shared/ui/src/lib/pipes/number-format/number-format.pipe';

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

  onPriceOrLaborChanged(formField: string, price: string | number, labor: string | number, event: any) {
    if (!this.priceAndLaborForm.valid) {
      formField === 'price' ? this.priceCell.nativeElement.focus() : this.laborCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(price, labor, this.priceLabor.quantity, this.priceLabor.priceLaborUnit);
      if (event.type === 'keyup' && event.key === 'Enter') {
        const formatedValue =
          formField === 'price'
            ? this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2)
            : this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3);
        this.priceAndLaborForm.get(formField).setValue(formatedValue);
        formField === 'price' ? this.priceCell.nativeElement.blur() : this.laborCell.nativeElement.blur();
      }
    }
  }

  onPriceUnitOrLaborUnitChanged(formField: string, event: any) {
    if (event.target.value === '') {
      this.priceAndLaborForm.get(formField).setValue(0);
    }
    if (!this.priceAndLaborForm.valid) {
      formField === 'priceUnit' ? this.priceUnitCell.nativeElement.focus() : this.laborUnitCell.nativeElement.focus();
    } else {
      this.emitTotalPriceLaborEvent(
        this.priceLabor.price.price,
        this.priceLabor.labor.labor,
        this.priceLabor.quantity,
        event.target.value
      );
      if (event.type === 'keyup' && event.key === 'Enter') {
        formField === 'priceUnit' ? this.priceUnitCell.nativeElement.blur() : this.laborUnitCell.nativeElement.blur();
      }
    }
  }

  onEndPriceOrLaborEditing(formField: string, cellValue: number, fractionDigits: number) {
    if (!this.priceAndLaborForm.valid) {
      formField === 'price' ? this.priceCell.nativeElement.focus() : this.laborCell.nativeElement.focus();
    } else {
      const formatedValue = this.numberFormatPipe.transform(cellValue, fractionDigits, fractionDigits);
      this.priceAndLaborForm.get(formField).setValue(formatedValue);
    }
  }

  onEndPriceUnitOrLaborUnitEditing(formField: string) {
    if (!this.priceAndLaborForm.valid) {
      formField === 'priceUnit' ? this.priceUnitCell.nativeElement.focus() : this.laborUnitCell.nativeElement.focus();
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

  onStartEditing(cellName: string) {
    if (this.isEditable) {
      const numberValue = this.convertFormattedRepresentationToNumber(this.priceAndLaborForm.get(cellName).value);
      this.priceAndLaborForm.get(cellName).setValue(numberValue);
    }
  }

  private convertFormattedRepresentationToNumber(formattedValue: string): number {
    const valueString = formattedValue.toString().replace(/,|’/g, '');
    const valueNumber = parseFloat(valueString);
    return valueNumber;
  }

  private emitTotalPriceLaborEvent(price: any, labor: any, quantity: number, priceLaborUnit: number) {
    this.priceLabor.price.price = this.convertFormattedRepresentationToNumber(price);
    this.priceLabor.labor.labor = this.convertFormattedRepresentationToNumber(labor);
    this.priceLabor.quantity = quantity;
    this.priceLabor.priceLaborUnit = Number(priceLaborUnit);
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

  updateForm() {
    if (this.priceAndLaborForm) {
      const formatedPriceValue = this.numberFormatPipe.transform(this.priceLabor.price.price, 2, 2);
      this.priceAndLaborForm.get('price').setValue(formatedPriceValue);

      const formatedLaborValue = this.numberFormatPipe.transform(this.priceLabor.labor.labor, 3, 3);
      this.priceAndLaborForm.get('labor').setValue(formatedLaborValue);

      this.priceAndLaborForm.get('priceUnit').setValue(this.priceLabor.priceLaborUnit);
      this.priceAndLaborForm.get('laborUnit').setValue(this.priceLabor.priceLaborUnit);
    }
  }
}
