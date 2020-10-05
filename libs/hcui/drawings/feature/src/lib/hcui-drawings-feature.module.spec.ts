import { async, TestBed } from '@angular/core/testing';
import { HcuiDrawingsFeatureModule } from './hcui-drawings-feature.module';

describe('HcuiDrawingsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiDrawingsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiDrawingsFeatureModule).toBeDefined();
  });
});
