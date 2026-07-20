import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiCloseoutDataAccessModule } from './hcui-closeout-data-access.module';

describe('HcuiCloseoutDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiCloseoutDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiCloseoutDataAccessModule).toBeDefined();
  });
});
