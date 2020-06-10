import { async, TestBed } from '@angular/core/testing';
import { HcuiCloseoutDataAccessModule } from './hcui-closeout-data-access.module';

describe('HcuiCloseoutDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiCloseoutDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiCloseoutDataAccessModule).toBeDefined();
  });
});
