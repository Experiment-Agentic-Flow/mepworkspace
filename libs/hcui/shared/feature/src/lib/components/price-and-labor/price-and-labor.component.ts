import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { takeWhile } from 'rxjs/operators';
import { PriceLaborService } from '@hcworkspace/hcui/shared/feature';

import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ElementRef,
  OnDestroy,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-price-and-labor',
  templateUrl: './price-and-labor.component.html',
  styleUrls: ['./price-and-labor.component.scss'],
})
export class PriceAndLaborComponent implements OnInit, OnDestroy {
  @ViewChild('priceCell') priceCell: ElementRef;
  @ViewChild('laborCell') laborCell: ElementRef;
  @ViewChild('priceUnitCell') priceUnitCell: ElementRef;
  @ViewChild('laborUnitCell') laborUnitCell: ElementRef;

  @Input() priceLaborQuantity: PriceLaborQuantity;

  @Input() isPriceLaborUnitColumnVisible = true;
  @Input() currencySymbol: string;
  @Input() isTotalsCalculationsEnabled = true;
  @Input() isEditable = false;
  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  priceAndLaborForm: FormGroup;
  isAlive = true;

  constructor(
    private formBuilder: FormBuilder,
    private priceLaborService: PriceLaborService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}
  // this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
  //   minimumFractionDigits: 3,
  //   maximumFractionDigits: 3
  // })
  ngOnInit() {
    this.priceAndLaborForm = this.formBuilder.group({
      price: new FormControl(this.getLocalizedValue(Number(this.priceLaborQuantity.price.price), 2), [
        Validators.min(0),
        Validators.max(99999.0),
      ]),
      labor: new FormControl(this.getLocalizedValue(Number(this.priceLaborQuantity.labor.labor), 3), [
        Validators.min(0),
      ]),
      priceUnit: new FormControl(this.priceLaborQuantity.priceLaborUnit, [Validators.min(0.0000000000001)]),
      laborUnit: new FormControl(this.priceLaborQuantity.priceLaborUnit, [Validators.min(0.0000000000001)]),
    });

    if (!this.isEditable) {
      this.priceAndLaborForm.get('price').clearValidators();
      this.priceAndLaborForm.get('labor').clearValidators();
      this.priceAndLaborForm.get('priceUnit').clearValidators();
      this.priceAndLaborForm.get('laborUnit').clearValidators();
    }

    this.updatePriceLaborQuantity();
  }

  ngOnChanges() {
    this.updateForm();
    this.updatePriceLaborQuantity();
    // this.priceLaborQuantity.priceLaborUnit = 1;
    this.calculateTotals(
      this.priceLaborQuantity.price.price,
      this.priceLaborQuantity.labor.labor,
      this.priceLaborQuantity.quantity,
      this.priceLaborQuantity.priceLaborUnit
    );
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
      this.calculateTotals(price, labor, this.priceLaborQuantity.quantity, this.priceLaborQuantity.priceLaborUnit);
      if (event.type === 'keyup' && event.key === 'Enter') {
        const formatedValue =
          formField === 'price'
            ? this.getLocalizedValue(Number(this.priceLaborQuantity.price.price), 2)
            : this.getLocalizedValue(Number(this.priceLaborQuantity.labor.labor), 3);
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
      this.calculateTotals(
        this.priceLaborQuantity.price.price,
        this.priceLaborQuantity.labor.labor,
        this.priceLaborQuantity.quantity,
        event.target.value
      );
      this.priceAndLaborForm.get('priceUnit').setValue(this.priceLaborQuantity.priceLaborUnit);
      this.priceAndLaborForm.get('laborUnit').setValue(this.priceLaborQuantity.priceLaborUnit);
      if (event.type === 'keyup' && event.key === 'Enter') {
        formField === 'priceUnit' ? this.priceUnitCell.nativeElement.blur() : this.laborUnitCell.nativeElement.blur();
      }
    }
  }

  onEndPriceOrLaborEditing(formField: string, cellValue: number, fractionDigits: number) {
    if (!this.priceAndLaborForm.valid) {
      formField === 'price' ? this.priceCell.nativeElement.focus() : this.laborCell.nativeElement.focus();
    } else {
      const formatedValue = this.getLocalizedValue(Number(cellValue), fractionDigits);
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

  private calculateTotals(price: any, labor: any, quantity: number, priceLaborUnit: number) {
    this.priceLaborQuantity.price.price = this.convertFormattedRepresentationToNumber(price);
    this.priceLaborQuantity.labor.labor = this.convertFormattedRepresentationToNumber(labor);
    this.priceLaborQuantity.quantity = quantity;
    this.priceLaborQuantity.priceLaborUnit = Number(priceLaborUnit);
    if (this.isTotalsCalculationsEnabled) {
      this.priceLaborService
        .calculateTotalPriceLabor(
          this.priceLaborQuantity.price.price,
          this.priceLaborQuantity.labor.labor,
          this.priceLaborQuantity.quantity,
          this.priceLaborQuantity.priceLaborUnit
        )
        .pipe(takeWhile(() => this.isAlive))
        .subscribe((totals) => {
          this.priceLaborQuantity.price.totalPrice = totals.totalPrice;
          this.priceLaborQuantity.labor.totalLabor = totals.totalLabor;
          this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);
        });
    }
  }

  private updatePriceLaborQuantity() {
    this.priceLaborQuantity.price.price = this.priceLaborQuantity.price.price || 0;
    this.priceLaborQuantity.price.totalPrice = this.priceLaborQuantity.price.totalPrice || 0;
    this.priceLaborQuantity.labor.labor = this.priceLaborQuantity.labor.labor || 0;
    this.priceLaborQuantity.labor.totalLabor = this.priceLaborQuantity.labor.totalLabor || 0;
    this.priceLaborQuantity.priceLaborUnit = this.priceLaborQuantity.priceLaborUnit || 1;
  }

  updateForm() {
    if (this.priceAndLaborForm) {
      const formatedPriceValue = this.getLocalizedValue(Number(this.priceLaborQuantity.price.price), 2);
      this.priceAndLaborForm.get('price').setValue(formatedPriceValue);

      const formatedLaborValue = this.getLocalizedValue(Number(this.priceLaborQuantity.labor.labor), 3);
      this.priceAndLaborForm.get('labor').setValue(formatedLaborValue);

      this.priceAndLaborForm.get('priceUnit').setValue(this.priceLaborQuantity.priceLaborUnit);
      this.priceAndLaborForm.get('laborUnit').setValue(this.priceLaborQuantity.priceLaborUnit);
    }
  }

  private getLocalizedValue(value: number, fractionDigits: number) {
    return this.translocoLocaleService.localizeNumber(value, 'decimal', this.translocoLocaleService.getLocale(), {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
