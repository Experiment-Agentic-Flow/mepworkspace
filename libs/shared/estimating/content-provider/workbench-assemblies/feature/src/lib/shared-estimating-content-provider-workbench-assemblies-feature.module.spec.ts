import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule } from './shared-estimating-content-provider-workbench-assemblies-feature.module';

describe('SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule).toBeDefined();
  });
});
