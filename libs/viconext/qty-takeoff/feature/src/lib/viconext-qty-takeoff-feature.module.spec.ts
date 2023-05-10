import { waitForAsync, TestBed } from '@angular/core/testing';
import { ViconextQtyTakeoffFeatureModule } from './viconext-qty-takeoff-feature.module';

describe('ViconextQtyTakeoffFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQtyTakeoffFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQtyTakeoffFeatureModule).toBeDefined();
  });
});
