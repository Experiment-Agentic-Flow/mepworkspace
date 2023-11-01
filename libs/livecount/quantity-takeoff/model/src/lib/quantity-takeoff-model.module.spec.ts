import { TestBed, waitForAsync } from '@angular/core/testing';
import { QuantityTakeoffModelModule } from './quantity-takeoff-model.module';

describe('QuantityTakeoffModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [QuantityTakeoffModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(QuantityTakeoffModelModule).toBeDefined();
  });
});
