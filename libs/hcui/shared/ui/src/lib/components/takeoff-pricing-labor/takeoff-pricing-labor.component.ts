import { Labor } from './../../models/labor';
import { PriceLabor } from './../../models/pricing-labor';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import { Price } from '../../models/price';

@Component({
  selector: 'mep-takeoff-pricing-labor',
  templateUrl: './takeoff-pricing-labor.component.html',
  styleUrls: ['./takeoff-pricing-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffPricingLaborComponent implements OnInit, OnChanges {
  @Input() priceLabor: PriceLabor;
  @Input() currencySymbol: string;
  @Input() editable = false;
  @Output() priceDataEvent = new EventEmitter();
  @Output() laborDataEvent = new EventEmitter();

  priceDataSource: Price[];
  laborDataSource: Labor[];
  constructor() {}

  ngOnInit() {
    if (this.priceLabor !== undefined) {
      this.priceDataSource = [this.priceLabor.price];
      this.laborDataSource = [this.priceLabor.labor];
      this.processPriceDataSource(this.priceDataSource);
      this.processLaborDataSource(this.laborDataSource);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.priceLabor) {
      this.priceLabor = changes.priceLabor.currentValue;
      this.ngOnInit();
    }
  }

  processPriceDataSource(dataSource) {
    for (let index = 0; index < dataSource.length; index++) {
      if (isNaN(dataSource[index].priceLaborUnit)) {
        dataSource[index].priceLaborUnitDisplayValue = 1;
      } else {
        dataSource[index].priceLaborUnitDisplayValue = parseFloat(dataSource[index].priceLaborUnit);
      }
      dataSource[index].totalPrice = this.calculateTotal(
        dataSource[index].price,
        dataSource[index].quantity,
        dataSource[index].priceLaborUnitDisplayValue
      );
    }
  }

  processLaborDataSource(dataSource) {
    for (let index = 0; index < dataSource.length; index++) {
      if (isNaN(dataSource[index].priceLaborUnit)) {
        dataSource[index].priceLaborUnitDisplayValue = 1;
      } else {
        dataSource[index].priceLaborUnitDisplayValue = parseFloat(dataSource[index].priceLaborUnit);
      }
      dataSource[index].totalLabor = this.calculateTotal(
        dataSource[index].labor,
        dataSource[index].quantity,
        dataSource[index].priceLaborUnitDisplayValue
      );
    }
  }

  calculateTotal(price, quantity, priceLaborUnit) {
    return (price * quantity) / priceLaborUnit;
  }

  onPriceChanged(dataSource: any, newData: any): void {
    dataSource.setValue(newData);
    const priceObject = dataSource.data;
    priceObject.totalPrice = this.calculateTotal(
      priceObject.price,
      priceObject.quantity,
      priceObject.priceLaborUnitDisplayValue
    );
    this.priceDataEvent.emit({ priceObject });
  }

  onLaborChanged(dataSource: any, newData: any): void {
    dataSource.setValue(newData);
    const laborObject = dataSource.data;
    laborObject.totalLabor = this.calculateTotal(
      laborObject.labor,
      laborObject.quantity,
      laborObject.priceLaborUnitDisplayValue
    );
    this.laborDataEvent.emit({ laborObject });
  }
}
