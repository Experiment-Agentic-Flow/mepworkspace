import { Observable, of } from "rxjs";
import { PipingItem } from "../models/piping-item.model";
import { Injectable } from "@angular/core";
import { delay } from "rxjs/operators";
import { TakeoffSummary } from "../models/takeoff-summary.model";


@Injectable()
export class SummaryService {
  private pipingItems = [
    {
      id: '123',
      system: 'Domestic hot water',
      material: 'Copper (Sweat)',
      materialImage: '',
      itemName: 'Reducer',
      itemType: 'Fitting',
      manufacturer: 'Elkhart',
      size: '1/4"',
      quantity: 10,
      quantityUnit: '',
      listPrice: 2.0,
      listPriceUnit: 'ea',
      quotedDiscount: 100,
      quotedNetPrice: 2,
      labor: 1,
      laborUnit: 'hr',
      laborAdjustment: 100,
      priceTotal: 20.0,
      laborTotal: 10
    },
    {
      id: '123',
      system: 'Chilled water',
      material: 'Cast Iron (Weld)',
      materialImage: '',
      itemName: 'Pipe',
      itemType: 'Pipe',
      manufacturer: 'Mueller',
      size: '1/2"',
      quantity: 10,
      quantityUnit: 'ft',
      listPrice: 2.0,
      listPriceUnit: "ft",
      quotedDiscount: 100,
      quotedNetPrice: 2,
      labor: .5,
      laborUnit: 'hr',
      laborAdjustment: 100,
      priceTotal: 20.0,
      laborTotal: 10
    }
  ];

  getPipingItems(): Observable<PipingItem[]> {
    return of(this.pipingItems).pipe(delay(1));
  }

  getSummary(): Observable<TakeoffSummary> {
    return of({
      pipingItems: this.pipingItems,
      jobItems: [
        { id: '1', category: 'Job Item', name: 'Some kind of job item.', quantity: 87 },
        { id: '2', category: 'Job Item', name: 'Another job item', quantity: 23 },
        { id: '3', category: 'Equipment', name: 'Another job item', quantity: 7 },
        { id: '4', category: 'Equipment', name: 'Another job item', quantity: 1 },
        { id: '5', category: 'Equipment', name: 'Another job item', quantity: 1 },
        { id: '6', category: 'Miscellaneous', name: 'Another job item', quantity: 1 },
        { id: '7', category: 'Miscellaneous', name: 'Another job item', quantity: 1 },
        { id: '8', category: 'Miscellaneous', name: 'Another job item', quantity: 2 },
        { id: '9', category: 'Miscellaneous', name: 'Another job item', quantity: 3 }
      ]
    });
  }
}