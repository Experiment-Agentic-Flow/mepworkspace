import { TestBed } from '@angular/core/testing';
import { HcuiSharedFeatureModule } from './hcui-shared-feature.module';

describe('HcuiSharedFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSharedFeatureModule.forRoot(<any>{})],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiSharedFeatureModule).toBeDefined();
  });
});
