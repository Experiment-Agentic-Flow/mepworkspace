import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ManufacturersService } from './manufacturers.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dManufacturersDataAccessModule } from '@hcworkspace/vendorweb3d/manufacturers/data-access';

describe('ManufacturersService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dManufacturersDataAccessModule)],
      providers: [ManufacturersService],
    });
  });

  it('should be created', () => {
    const manufacturersService: ManufacturersService = TestBed.inject(ManufacturersService);
    expect(manufacturersService).toBeTruthy();
  });
});
