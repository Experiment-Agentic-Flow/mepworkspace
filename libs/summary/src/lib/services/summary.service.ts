import { Observable, of } from "rxjs";
import { PricedItem } from "../models/priced-item.model";
import { Injectable } from "@angular/core";
import { delay } from "rxjs/operators";


@Injectable()
export class SummaryService {

  getPricedItems(): Observable<PricedItem[]> {

    return of([
      {
        id: '1',
        system: 'Domestic hot water',
        material: 'Copper (Sweat)',
        materialImage: '',
        itemDescription: 'Reducer',
        itemType: 'Fitting',
        manufacturer: 'Elkhart',
        size: '1/4"',
        quantity: 10,
        quantityUnit: '',
        price: 3.0,
        priceUnit: 'ea',
        discountMultiplier: 1.0,
        netPrice: 3.0,
        laborHours: 1,
        laborFactor: 1.0
      },
      {
        id: '2',
        system: 'Chilled water',
        material: 'Cast Iron (Weld)',
        materialImage: '',
        itemDescription: 'Pipe',
        itemType: 'Pipe',
        manufacturer: 'Mueller',
        size: '1/2"',
        quantity: 10,
        quantityUnit: 'ft',
        price: 2.0,
        priceUnit: "ft",
        discountMultiplier: 1.0,
        netPrice: 2.0,
        laborHours: .5,
        laborFactor: 1.0
      }
    ]).pipe(delay(1)); // ensure service returns data async to simulate a real service
    
  
  }
}