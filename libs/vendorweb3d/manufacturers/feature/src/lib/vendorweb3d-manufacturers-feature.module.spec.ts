import { TestBed, waitForAsync } from '@angular/core/testing';
import { Vendorweb3dManufacturersFeatureModule } from './vendorweb3d-manufacturers-feature.module';

describe('Vendorweb3dManufacturersFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [Vendorweb3dManufacturersFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(Vendorweb3dManufacturersFeatureModule).toBeDefined();
  });
});
