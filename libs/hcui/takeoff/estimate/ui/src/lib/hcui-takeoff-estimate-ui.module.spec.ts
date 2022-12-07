import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateUiModule } from './hcui-takeoff-estimate-ui.module';

describe('HcuiTakeoffEstimateUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateUiModule.forRoot()],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffEstimateUiModule).toBeDefined();
  });
});
