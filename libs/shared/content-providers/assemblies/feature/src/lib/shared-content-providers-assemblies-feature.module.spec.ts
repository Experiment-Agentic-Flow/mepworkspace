import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersAssembliesFeatureModule } from './shared-content-providers-assemblies-feature.module';

describe('SharedContentProvidersAssembliesFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersAssembliesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersAssembliesFeatureModule).toBeDefined();
  });
});
