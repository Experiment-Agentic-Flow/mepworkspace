import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiLegacyTakeoffDataAccessModule } from './hcui-legacy-takeoff-data-access.module';

describe('HcuiLegacyTakeoffDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyTakeoffDataAccessModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyTakeoffDataAccessModule).toBeDefined();
  });
});
