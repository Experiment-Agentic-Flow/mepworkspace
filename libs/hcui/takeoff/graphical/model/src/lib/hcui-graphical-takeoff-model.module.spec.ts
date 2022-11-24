import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiGraphicalTakeoffModelModule } from './hcui-graphical-takeoff-model.module';

describe('HcuiGraphicalTakeoffModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiGraphicalTakeoffModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiGraphicalTakeoffModelModule).toBeDefined();
  });
});
