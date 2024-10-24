import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductDetailsService } from './product-details.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dManufacturersDataAccessModule } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';

describe('ProductDetailsService', () => {
  let productDetailsService: ProductDetailsService;
  let http: HttpClient;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dManufacturersDataAccessModule)],
      providers: [ProductDetailsService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });

    productDetailsService = TestBed.inject(ProductDetailsService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(productDetailsService).toBeTruthy();
  });

  it('getProductDetails should should call appropriate end point', () => {
    jest.spyOn(http, 'get').mockReturnValue(of([]));

    const productId = 'test-123';

    productDetailsService.getProductDetails(productId).subscribe(() => {
      expect(http.get).toHaveBeenCalledWith(`${baseUri}/products/${productId}`);
    });
  });
});
