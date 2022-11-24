import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimateTakeoffDataAccessModule } from './hcui-estimate-takeoff-data-access.module';

describe('HcuiEstimateTakeoffDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateTakeoffDataAccessModule).toBeDefined();
  });
});
