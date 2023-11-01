import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffCoreModelModule } from './hcui-takeoff-core-model.module';

describe('HcuiTakeoffSharedModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffCoreModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffCoreModelModule).toBeDefined();
  });
});
