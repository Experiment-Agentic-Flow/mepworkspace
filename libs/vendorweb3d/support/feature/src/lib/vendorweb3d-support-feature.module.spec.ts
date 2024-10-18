import { TestBed, waitForAsync } from '@angular/core/testing';
import { Vendorweb3dSupportFeatureModule } from './vendorweb3d-support-feature.module';

describe('Vendorweb3dManufacturersFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [Vendorweb3dSupportFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(Vendorweb3dSupportFeatureModule).toBeDefined();
  });
});
