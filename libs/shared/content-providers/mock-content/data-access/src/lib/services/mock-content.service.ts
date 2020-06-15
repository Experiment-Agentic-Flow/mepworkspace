import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { MockProductData, mockProductData } from './mock-data';

@Injectable({ providedIn: 'root' })
export class MockContentService {

  constructor() { }

  searchProducts(keyWord?: string): Observable<MockProductData[]> {
    const filteredProducts = mockProductData.filter(p => !keyWord || p.description.includes(keyWord));
    return of(filteredProducts);
  }
}
