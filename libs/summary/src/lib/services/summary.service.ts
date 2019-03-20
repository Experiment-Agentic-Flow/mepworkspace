import { Observable, of, throwError } from "rxjs";
import { Injectable } from "@angular/core";
import { delay } from "rxjs/operators";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpErrorResponse } from "@angular/common/http";


@Injectable()
export class SummaryService {
  private mockData: TakeoffSummary[] = [
    {
      
      id: "1",
      pricedItems: [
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
          discountMultiplier: 0.5,
          netPrice: 2.0,
          laborHours: .5,
          laborFactor: 1.0
        },
        {
          id: '3',
          system: 'Domestic hot water',
          material: 'Copper (Sweat)',
          materialImage: '',
          itemDescription: '45 Elbow',
          itemType: 'Fitting',
          manufacturer: 'Elkhart',
          size: '1/4"',
          quantity: 10,
          quantityUnit: '',
          price: 0.5,
          priceUnit: 'ea',
          discountMultiplier: 1.0,
          netPrice: 0.5,
          laborHours: 1,
          laborFactor: 0.25
        },
        {
          id: '4',
          system: 'Chilled water',
          material: 'Cast Iron (Weld)',
          materialImage: '',
          itemDescription: 'Tee',
          itemType: 'Fitting',
          manufacturer: 'Mueller',
          size: '1/4"',
          quantity: 10,
          quantityUnit: '',
          price: 0.5,
          priceUnit: 'ea',
          discountMultiplier: 1.0,
          netPrice: 0.5,
          laborHours: 0.5,
          laborFactor: 0.25
        },
        {
          id: '5',
          system: 'Cold water',
          material: 'Copper (Sweat)',
          materialImage: '',
          itemDescription: '90 Elbow',
          itemType: 'Fitting',
          manufacturer: 'Mueller',
          size: '1/2"',
          quantity: 20,
          quantityUnit: '',
          price: 3,
          priceUnit: 'ea',
          discountMultiplier: 1.0,
          netPrice: 3,
          laborHours: 0.5,
          laborFactor: 0.25
        },
        {
          id: '6',
          system: 'Domestic hot water',
          material: 'Copper (Sweat)',
          materialImage: '',
          itemDescription: 'Pipe',
          itemType: 'Pipe',
          manufacturer: 'Elkhart',
          size: '1/4"',
          quantity: 10,
          quantityUnit: 'ft',
          price: 2.0,
          priceUnit: 'ft',
          discountMultiplier: 1,
          netPrice: 2.0,
          laborHours: 1,
          laborFactor: 1.0
        },
      ],
      quotedItems: [
        { id: '1', category: 'Quoted item catagory with a very very long description.', name: 'Some kind of job item.', quantity: 87 },
        { id: '2', category: 'Quoted item', name: 'Another quoted item', quantity: 23 },
        { id: '3', category: 'Equipment', name: 'Another quoted item with a very very very very very long description', quantity: 7 },
        { id: '4', category: 'Equipment', name: 'Another quoted item', quantity: 1 },
        { id: '5', category: 'Equipment', name: 'Another quoted item', quantity: 1 },
        { id: '6', category: 'Miscellaneous', name: 'Another quoted item', quantity: 1 },
        { id: '7', category: 'Miscellaneous', name: 'Another quoted item', quantity: 1 },
        { id: '8', category: 'Miscellaneous', name: 'Another quoted item', quantity: 2 },
        { id: '9', category: 'Miscellaneous', name: 'Another quoted item', quantity: 3 }  
      ]
    },
    {
      id: "2",
      pricedItems: [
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
          laborHours: 1,
          laborFactor: 1.0
        }
      ],
      quotedItems: [
        { id: '1', category: 'Quoted item catagory with a very very long description.', name: 'Some kind of job item.', quantity: 87 }
      ]
    }
  ];

  getSummary(id: string): Observable<TakeoffSummary> {
    const summary = this.mockData.find(d => d.id === id);
    if(!summary) { throwError(new HttpErrorResponse({ status: 404 })) }

    return of(summary).pipe(delay(10)); // ensure service returns data async to simulate a real service
  }
}