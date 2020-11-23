import { async, TestBed } from '@angular/core/testing';
import { ItemLibraryProviderConfig } from '@hcworkspace/hcui-content-providers/hcui-content-providers-item-library/feature';
import { SharedContentProvidersItemLibraryFeatureModule } from './shared-content-providers-item-library-feature.module';

describe('SharedContentProvidersItemLibraryFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersItemLibraryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersItemLibraryFeatureModule).toBeDefined();
  });

  it('should provider the module configuration file', () => {
    const config = TestBed.inject((ItemLibraryProviderConfig));
    expect(config).toBeDefined();
  });
});
