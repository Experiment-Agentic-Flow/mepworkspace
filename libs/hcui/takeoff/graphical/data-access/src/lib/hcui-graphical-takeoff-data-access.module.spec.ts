import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiGraphicalTakeoffDataAccessModule } from './hcui-graphical-takeoff-data-access.module';

describe('HcuiGraphicalTakeoffDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiGraphicalTakeoffDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiGraphicalTakeoffDataAccessModule).toBeDefined();
  });
});
