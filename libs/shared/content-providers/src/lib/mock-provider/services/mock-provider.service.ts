import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { MockProductData, mockProductData } from './mock-data';
import { MockProviderModule } from '../mock-provider.module';

@Injectable({ providedIn: MockProviderModule })
export class MockProviderService {

  constructor() { }

  searchProducts(keyWord?: string): Observable<MockProductData[]> {
    const filteredProducts = mockProductData.filter(p => !keyWord || p.description.includes(keyWord));
    return of(filteredProducts);
  }
}
