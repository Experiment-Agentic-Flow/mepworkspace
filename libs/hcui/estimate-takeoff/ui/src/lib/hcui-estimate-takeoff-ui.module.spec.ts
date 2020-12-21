import { async, TestBed } from '@angular/core/testing';
import { HcuiEstimateTakeoffUiModule } from './hcui-estimate-takeoff-ui.module';

describe('HcuiEstimateTakeoffUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot()]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffUiModule).toBeDefined();
  });
});
