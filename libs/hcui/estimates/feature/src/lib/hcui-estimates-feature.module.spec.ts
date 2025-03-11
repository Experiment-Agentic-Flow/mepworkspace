import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { HcuiEstimatesFeatureModule } from './hcui-estimates-feature.module';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

describe('HcuiEstimatesFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HcuiEstimatesFeatureModule,
        // StoreModule.forRoot({}),
        // EffectsModule.forRoot([])
      ],
      // providers: [
      //   { provide: ENVIRONMENT_TYPE, useValue: 'test' },
      //   { provide: ENVIRONMENT_REGION, useValue: 'us' },
      // ]
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiEstimatesFeatureModule).toBeDefined();
  });

  it('should provide a transloco scope provider that loads the feature translations', () => {
    const translocoScopes = TestBed.inject<any>(TRANSLOCO_SCOPE);
    expect(translocoScopes[0].loader).toBeDefined();
  });
});
