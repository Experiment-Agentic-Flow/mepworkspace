import { async, TestBed } from '@angular/core/testing';
import { HcuiTakeoffDataAccessModule } from './hcui-takeoff-data-access.module';

describe('HcuiTakeoffDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffDataAccessModule).toBeDefined();
  });
});
