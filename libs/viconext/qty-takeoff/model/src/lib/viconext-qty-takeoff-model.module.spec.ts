import { TestBed, waitForAsync } from '@angular/core/testing';
import { ViconextQtyTakeoffModelModule } from './viconext-qty-takeoff-model.module';

describe('HcuiTakeoffSharedModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQtyTakeoffModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQtyTakeoffModelModule).toBeDefined();
  });
});
