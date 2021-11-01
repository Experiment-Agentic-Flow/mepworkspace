import { TestBed } from '@angular/core/testing';
import { ProductSetupService } from './product-setup.service';

describe('ProductSetupService', () => {
  let service: ProductSetupService;

  beforeEach(() => TestBed.configureTestingModule({}));

  beforeEach(() => {
    service = TestBed.inject(ProductSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return blueMidBkg_logoOnly logo', () => {
    const logo = service.getHeaderIcon();

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });
});
