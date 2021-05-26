import { TestBed } from '@angular/core/testing';
import { HcuiSharedFeatureModule } from './hcui-shared-feature.module';

describe('HcuiEstimateTakeoffFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSharedFeatureModule.forRoot(<any>{})],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiSharedFeatureModule).toBeDefined();
  });
});
