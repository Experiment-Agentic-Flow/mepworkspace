import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ManufacturersService } from './manufacturers.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dManufacturersDataAccessModule } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';

describe('ManufacturersService', () => {
  let manufacturersService: ManufacturersService;
  let http: HttpClient;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dManufacturersDataAccessModule)],
      providers: [
        ManufacturersService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
      ],
    });

    manufacturersService = TestBed.inject(ManufacturersService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    const manufacturersService: ManufacturersService = TestBed.inject(ManufacturersService);
    expect(manufacturersService).toBeTruthy();
  });

  it('getManufacturers should call appropriate end point without params', () => {
    jest.spyOn(http, 'get').mockReturnValue(of([]));

    manufacturersService.getManufacturers().subscribe(() => {
      expect(http.get).toHaveBeenCalledWith(`${baseUri}/manufacturers`);
    });
  });

  it('getManufacturers should call appropriate end point with params', () => {
    jest.spyOn(http, 'get').mockReturnValue(of([]));

    manufacturersService.getManufacturers(1, 1, '2.0').subscribe(() => {
      expect(http.get).toHaveBeenCalledWith(`${baseUri}/manufacturers?Pagination.PageNumber=1&Pagination.PageSize=1&api-version=2.0`);
    });
  });
});
