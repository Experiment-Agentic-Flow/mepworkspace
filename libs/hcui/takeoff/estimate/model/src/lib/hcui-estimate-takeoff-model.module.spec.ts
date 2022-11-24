import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiEstimateTakeoffModelModule } from './hcui-estimate-takeoff-model.module';

describe('HcuiEstimateTakeoffModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffModelModule).toBeDefined();
  });
});
