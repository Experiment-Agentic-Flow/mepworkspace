import { waitForAsync, TestBed } from '@angular/core/testing';
import { QuantityTakeoffUiModule } from './quantity-takeoff-ui.module';

describe('QuantityTakeoffUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [QuantityTakeoffUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(QuantityTakeoffUiModule).toBeDefined();
  });
});
