import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffLibraryFeatureModule } from './hcui-takeoff-library-feature.module';

describe('HcuiTakeoffLibraryFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffLibraryFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffLibraryFeatureModule).toBeDefined();
  });
});
