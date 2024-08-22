import { TestBed, waitForAsync } from '@angular/core/testing';
import { Vendorweb3dSearchFeatureModule } from './vendorweb3d-search-feature.module';

describe('Vendorweb3dHomePageFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [Vendorweb3dSearchFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(Vendorweb3dSearchFeatureModule).toBeDefined();
  });
});