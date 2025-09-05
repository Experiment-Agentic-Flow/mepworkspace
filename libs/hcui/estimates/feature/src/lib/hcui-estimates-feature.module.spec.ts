import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { HcuiEstimatesFeatureModule } from './hcui-estimates-feature.module';

describe('HcuiEstimatesFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimatesFeatureModule],
    });
  });

  it('should create', () => {
    expect(HcuiEstimatesFeatureModule).toBeDefined();
  });

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[0].loader).toBeDefined();
  });
});
