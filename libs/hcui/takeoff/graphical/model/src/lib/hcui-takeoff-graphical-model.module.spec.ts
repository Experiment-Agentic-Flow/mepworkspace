import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffGraphicalModelModule } from './hcui-takeoff-graphical-model.module';

describe('HcuiTakeoffGraphicalModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffGraphicalModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffGraphicalModelModule).toBeDefined();
  });
});
