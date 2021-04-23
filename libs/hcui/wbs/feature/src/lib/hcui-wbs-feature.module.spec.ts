import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiWbsFeatureModule } from './hcui-wbs-feature.module';

describe('HcuiWbsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiWbsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(HcuiWbsFeatureModule).toBeDefined();
  });
});
