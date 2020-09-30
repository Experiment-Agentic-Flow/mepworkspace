import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersBuildingDataFeatureModule } from './shared-content-providers-building-data-feature.module';

describe('SharedContentProvidersBuildingDataFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersBuildingDataFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersBuildingDataFeatureModule).toBeDefined();
  });
});
