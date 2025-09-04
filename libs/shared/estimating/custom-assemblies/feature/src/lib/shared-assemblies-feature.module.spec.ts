import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedAssembliesFeatureModule } from './shared-assemblies-feature.module';

describe('SharedAssembliesFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedAssembliesFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedAssembliesFeatureModule).toBeDefined();
  });
});
