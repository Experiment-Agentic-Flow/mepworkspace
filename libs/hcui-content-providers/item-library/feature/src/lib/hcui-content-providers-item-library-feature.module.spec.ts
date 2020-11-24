import { async, TestBed } from '@angular/core/testing';
import { HcuiContentProvidersItemLibraryFeatureModule } from './hcui-content-providers-item-library-feature.module';

describe('SharedContentProvidersItemLibraryFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersItemLibraryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersItemLibraryFeatureModule).toBeDefined();
  });

});
