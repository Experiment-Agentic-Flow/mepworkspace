import { async, TestBed } from '@angular/core/testing';
import { HcuiEstimateTakeoffUiModule } from './hcui-estimate-takeoff-ui.module';
import { TranslocoModule } from '@ngneat/transloco';

describe('HcuiEstimateTakeoffUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffUiModule).toBeDefined();
  });
});
