import { TestBed, waitForAsync } from '@angular/core/testing';
import { Vendorweb3dRequestLicenseFeatureModule } from './vendorweb3d-request-license-feature.module';

describe('Vendorweb3dRequestLicenseFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [Vendorweb3dRequestLicenseFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(Vendorweb3dRequestLicenseFeatureModule).toBeDefined();
  });
});
