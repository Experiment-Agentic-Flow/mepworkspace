import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiLegacyTakeoffModelModule } from './hcui-legacy-takeoff-model.module';

describe('HcuiLegacyTakeoffModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyTakeoffModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyTakeoffModelModule).toBeDefined();
  });
});
