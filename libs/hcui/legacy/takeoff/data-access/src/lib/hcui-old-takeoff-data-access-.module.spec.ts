import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiOldTakeoffDataAccessModule } from './hcui-old-takeoff-data-access-.module';

describe('HcuiOldTakeoffDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiOldTakeoffDataAccessModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiOldTakeoffDataAccessModule).toBeDefined();
  });
});
