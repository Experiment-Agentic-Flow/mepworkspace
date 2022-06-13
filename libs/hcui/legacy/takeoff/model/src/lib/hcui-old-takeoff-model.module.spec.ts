import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiOldTakeoffModelModule } from './hcui-old-takeoff-model.module';

describe('HcuiOldTakeoffModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiOldTakeoffModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiOldTakeoffModelModule).toBeDefined();
  });
});
