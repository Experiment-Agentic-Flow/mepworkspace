import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffLibraryFeatureModule } from './hcui-takeoff-library-feature.module';

describe('HcuiTakeoffLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffLibraryFeatureModule).toBeDefined();
  });
});
