import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimatesDataAccessModule } from './hcui-estimates-data-access.module';

describe('HcuiEstimatesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimatesDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimatesDataAccessModule).toBeDefined();
  });
});
