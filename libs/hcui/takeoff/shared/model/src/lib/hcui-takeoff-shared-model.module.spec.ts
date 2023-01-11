import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffSharedModelModule } from './hcui-takeoff-shared-model.module';

describe('HcuiTakeoffSharedModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffSharedModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffSharedModelModule).toBeDefined();
  });
});
