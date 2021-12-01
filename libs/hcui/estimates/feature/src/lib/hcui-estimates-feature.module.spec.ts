import { waitForAsync, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { HcuiEstimatesFeatureModule } from './hcui-estimates-feature.module';

describe('HcuiEstimatesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimatesFeatureModule]
    });
  }));

  beforeEach(() => {
    HcuiEstimatesFeatureModule.overrideTranslations({});
  });
  it('should create', () => {
    expect(HcuiEstimatesFeatureModule).toBeDefined();
  });

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
   // expect(translocoScopes[0].scope).toEqual("mepEstimates");
    expect(translocoScopes[0].loader).toBeDefined();
  });
});
