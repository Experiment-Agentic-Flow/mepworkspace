import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentProviderTopazAssembliesFeatureModule } from './shared-estimating-content-provider-topaz-assemblies-feature.module';

describe('SharedEstimatingContentProviderTopazAssembliesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderTopazAssembliesFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatingContentProviderTopazAssembliesFeatureModule).toBeDefined();
  });
});
