import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTypicalsFeatureModule } from './hcui-typicals-feature.module';

describe('HcuiTypicalsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTypicalsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(HcuiTypicalsFeatureModule).toBeDefined();
  });
});
