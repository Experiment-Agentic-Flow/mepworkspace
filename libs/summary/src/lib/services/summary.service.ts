import { Observable, of } from "rxjs";
import { PipingItem } from "../models/piping-item.model";
import { Injectable } from "@angular/core";
import { delay } from "rxjs/operators";


@Injectable()
export class SummaryService {

  getPipingItems(): Observable<PipingItem[]> {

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
        price: 2.0,
        priceUnit: 'ea',
        discountMultiplier: 0.8,
        netPrice: 2.0,
        labor: 1,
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
        discountMultiplier: 0.5,
        netPrice: 2.0,
        labor: .5,
        laborFactor: 1.0
      }
    ]).pipe(delay(1)); // ensure service returns data async to simulate a real service
    
  
  }
}