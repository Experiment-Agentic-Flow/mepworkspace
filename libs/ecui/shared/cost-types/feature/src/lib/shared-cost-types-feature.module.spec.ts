import { async, TestBed } from '@angular/core/testing';
import { SharedCostTypesFeatureModule } from './shared-cost-types-feature.module';

describe('SharedCostTypesFeatureModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedCostTypesFeatureModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedCostTypesFeatureModule).toBeDefined();
  });
});
