import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { MockProductData, MockManufacturerData, mockManufacturerData, mockProductData } from './mock-data';

@Injectable({ providedIn: 'root' })
export class MockProviderService {

  constructor() { }

  searchProducts(keyWord?: string): Observable<MockProductData[]> {
    const filteredProducts = mockProductData.filter(p => !keyWord || p.description.includes(keyWord));
    return of (filteredProducts);
  }

  getManufacturers(): Observable<MockManufacturerData[]> {
    return of(mockManufacturerData);
  }
}
