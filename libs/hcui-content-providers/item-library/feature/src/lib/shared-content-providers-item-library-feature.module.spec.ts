import { async, TestBed } from '@angular/core/testing';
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

});
