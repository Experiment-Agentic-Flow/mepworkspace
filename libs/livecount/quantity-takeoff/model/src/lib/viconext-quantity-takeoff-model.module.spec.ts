import { TestBed, waitForAsync } from '@angular/core/testing';
import { ViconextQuantityTakeoffModelModule } from './viconext-Quantity-takeoff-model.module';

describe('HcuiTakeoffSharedModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQuantityTakeoffModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQuantityTakeoffModelModule).toBeDefined();
  });
});
