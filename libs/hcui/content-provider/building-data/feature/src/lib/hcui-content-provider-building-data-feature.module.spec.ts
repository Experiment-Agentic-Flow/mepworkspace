import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContentProviderBuildingDataFeatureModule } from './hcui-content-provider-building-data-feature.module';

describe('HcuiContentProviderBuildingDataFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderBuildingDataFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProviderBuildingDataFeatureModule).toBeDefined();
  });
});
