import { TestBed, waitForAsync } from '@angular/core/testing';
import { Vendorweb3dHomePageFeatureModule } from './vendorweb3d-homepage-feature.module';

describe('Vendorweb3dHomePageFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [Vendorweb3dHomePageFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(Vendorweb3dHomePageFeatureModule).toBeDefined();
  });
});