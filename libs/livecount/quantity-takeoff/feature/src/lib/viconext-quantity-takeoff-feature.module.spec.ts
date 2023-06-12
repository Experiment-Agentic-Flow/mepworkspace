import { waitForAsync, TestBed } from '@angular/core/testing';
import { ViconextQuantityTakeoffFeatureModule } from './viconext-quantity-takeoff-feature.module';

describe('ViconextQuantityTakeoffFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQuantityTakeoffFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQuantityTakeoffFeatureModule).toBeDefined();
  });
});
