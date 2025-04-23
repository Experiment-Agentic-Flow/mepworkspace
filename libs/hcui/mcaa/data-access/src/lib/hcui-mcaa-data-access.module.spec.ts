import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiMcaaDataAccessModule } from './hcui-mcaa-data-access.module';

describe('HcuiMcaaDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiMcaaDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiMcaaDataAccessModule).toBeDefined();
    HcuiMcaaDataAccessModule.forRoot();
  });
});
