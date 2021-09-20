import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiWbsDataAccessModule } from './hcui-wbs-data-access.module';

describe('HcuiWbsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiWbsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiWbsDataAccessModule).toBeDefined();
  });
});
