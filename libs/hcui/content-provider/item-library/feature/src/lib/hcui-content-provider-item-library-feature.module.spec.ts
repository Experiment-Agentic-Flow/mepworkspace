import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContentProviderItemLibraryFeatureModule } from './hcui-content-provider-item-library-feature.module';

describe('HcuiContentProviderItemLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderItemLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProviderItemLibraryFeatureModule).toBeDefined();
  });
});
