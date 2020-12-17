import { Labor } from './../../models/labor';
import { PriceLabor } from './../../models/pricing-labor';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { Price } from '../../models/price';

@Component({
  selector: 'mep-takeoff-pricing-labor',
  templateUrl: './takeoff-pricing-labor.component.html',
  styleUrls: ['./takeoff-pricing-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffPricingLaborComponent implements OnInit {

  @Input() currencySymbol: string;
  @Input() editable = true;
  @Input()
  get priceLabor() {
    return this.customPriceLabor;
  }
  set priceLabor(value: PriceLabor) {
    this.customPriceLabor = value;
    this.priceDataSource = [this.customPriceLabor.price];
    this.laborDataSource = [this.customPriceLabor.labor];
    this.processPriceDataSource(this.priceDataSource);
    this.processLaborDataSource(this.laborDataSource);
  }
  @Output() priceDataEvent = new EventEmitter();
  @Output() laborDataEvent = new EventEmitter();

  customPriceLabor: PriceLabor;
  priceDataSource: Price[];
  laborDataSource: Labor[];
  constructor() {}

  ngOnInit() {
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
    dataSource.data.price = newData;
    const priceObject = dataSource.data;
    priceObject.totalPrice = this.calculateTotal(
      priceObject.price,
      priceObject.quantity,
      priceObject.priceLaborUnitDisplayValue
    );
    this.priceDataEvent.emit({ priceObject });
  }

  onLaborChanged(dataSource: any, newData: any): void {
    dataSource.data.labor = newData;
    const laborObject = dataSource.data;
    laborObject.totalLabor = this.calculateTotal(
      laborObject.labor,
      laborObject.quantity,
      laborObject.priceLaborUnitDisplayValue
    );
    this.laborDataEvent.emit({ laborObject });
  }
}
