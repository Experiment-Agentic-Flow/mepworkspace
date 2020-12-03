import { PriceLabor } from './../../models/pricing-labor';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Labor } from '../../models/labor';
import { Price } from '../../models/price';

@Component({
  selector: 'mep-takeoff-pricing-labor',
  templateUrl: './takeoff-pricing-labor.component.html',
  styleUrls: ['./takeoff-pricing-labor.component.scss']
})
export class TakeoffPricingLaborComponent implements OnInit {
  @Input() priceLabor: PriceLabor;
  @Input() currencySymbol: string;
  @Input() editable: boolean;
  @Output() priceDataEvent = new EventEmitter();
  @Output() laborDataEvent = new EventEmitter();

  priceDataSource: Price[];
  laborDataSource: Labor[];
  constructor() {}

  ngOnInit() {
    this.priceDataSource = [{ price: 14536.162, priceLaborUnit: '100', totalPrice: 11111, quantity: 1 }];
    this.laborDataSource = [{ labor: 2134.1332, priceLaborUnit: '1000aa', totalLabor: 200, quantity: 1 }];
    if (this.priceDataSource !== undefined && this.priceDataSource.length > 0) {
      this.processPriceDataSource(this.priceDataSource);
    }

    if (this.laborDataSource !== undefined && this.laborDataSource.length > 0) {
      this.processLaborDataSource(this.laborDataSource);
    }
    //this.editable = true;
  }



  processPriceDataSource(dataSource) {
    for (let index = 0; index < dataSource.length; index++) {
      if (isNaN(dataSource[index].priceLaborUnit)) {
        dataSource[index].priceLaborUnitDisplayValue = 1;
      } else {
        dataSource[index].priceLaborUnitDisplayValue = parseFloat(dataSource[index].priceLaborUnit);
      }
      dataSource[index] = this.calculateTotalPrice(dataSource[index]);
    }
  }

  processLaborDataSource(dataSource) {
    for (let index = 0; index < dataSource.length; index++) {
      if (isNaN(dataSource[index].priceLaborUnit)) {
        dataSource[index].priceLaborUnitDisplayValue = 1;
      } else {
        dataSource[index].priceLaborUnitDisplayValue = parseFloat(dataSource[index].priceLaborUnit);
      }
      dataSource[index] = this.calculateTotaLabor(dataSource[index]);
    }
  }

  calculateTotalPrice(item) {
    item.totalPrice = (item.price * item.quantity) / item.priceLaborUnitDisplayValue;
    return item;
  }

  calculateTotaLabor(item) {
    item.totalLabor = (item.labor * item.quantity) / item.priceLaborUnitDisplayValue;
    return item;
  }

  onPriceChanged(dataSource: any, newData: any): void {
    dataSource.setValue(newData);
    let price = dataSource.data;
    price = this.calculateTotalPrice(price);
    this.priceDataEvent.emit({ price });
  }

  onLaborChanged(dataSource: any,  newData: any): void {
    dataSource.setValue(newData);
    let labor = dataSource.data;
    labor = this.calculateTotaLabor(labor);
    this.laborDataEvent.emit({ labor });
  }
}
