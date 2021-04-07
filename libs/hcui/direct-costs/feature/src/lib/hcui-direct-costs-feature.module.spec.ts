import { TestBed } from '@angular/core/testing';

import { HcuiDirectCostsFeatureModule } from './hcui-direct-costs-feature.module';

describe('HcuiEstimateTakeoffFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiDirectCostsFeatureModule.forRoot(<any>{})],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiDirectCostsFeatureModule).toBeDefined();
  });
});
