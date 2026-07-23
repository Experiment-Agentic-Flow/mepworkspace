import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureModule } from './quantity-takeoff-feature.module';

describe('QuantityTakeoffFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuantityTakeoffFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(QuantityTakeoffFeatureModule).toBeDefined();
  });
});
