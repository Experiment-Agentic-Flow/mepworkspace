import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { HttpClient } from '@angular/common/http';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class ProductDetailsService {
  constructor(
    private readonly httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  getProductDetails(productId: number | string): Observable<ProductDetails> {
    return this.httpClient.get<ProductDetails>(`${this.baseUri}/products/${productId}`);
  }
}
