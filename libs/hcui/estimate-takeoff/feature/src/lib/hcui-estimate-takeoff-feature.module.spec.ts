import { async, TestBed } from '@angular/core/testing';
import { HcuiEstimateTakeoffFeatureModule } from './hcui-estimate-takeoff-feature.module';

describe('HcuiEstimateTakeoffFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffFeatureModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffFeatureModule).toBeDefined();
  });
});
