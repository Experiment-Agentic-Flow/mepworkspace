import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimateTakeoffUiModule } from './hcui-estimate-takeoff-ui.module';

describe('HcuiEstimateTakeoffUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot()],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffUiModule).toBeDefined();
  });
});
