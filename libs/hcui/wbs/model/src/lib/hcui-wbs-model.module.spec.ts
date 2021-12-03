import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiWbsModelModule } from './hcui-wbs-model.module';

describe('HcuiWbsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiWbsModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiWbsModelModule).toBeDefined();
  });
});
