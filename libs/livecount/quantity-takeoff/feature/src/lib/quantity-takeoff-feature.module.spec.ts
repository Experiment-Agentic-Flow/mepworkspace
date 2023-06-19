import { waitForAsync, TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureModule } from './quantity-takeoff-feature.module';

describe('QuantityTakeoffFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [QuantityTakeoffFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(QuantityTakeoffFeatureModule).toBeDefined();
  });
});
