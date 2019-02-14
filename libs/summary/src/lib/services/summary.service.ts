import { Observable, of } from "rxjs";
import { PipingItem } from "../models/piping-item.model";

export class SummaryService {

  getPipingItems(): Observable<PipingItem[]> {

    return of([
      {
        id: '123',
        system: 'Domestic hot water',
        material: 'Copper (Sweat)',
        materialImage: '',
        itemName: 'Reducer',
        itemType: 'Fitting',
        manufacturer: 'Elkhart',
        size: '1.4"',
        quantity: 10,
        unit: '',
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
        size: '1.4"',
        quantity: 10,
        unit: 'ft',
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
    ]);
  
  }
}