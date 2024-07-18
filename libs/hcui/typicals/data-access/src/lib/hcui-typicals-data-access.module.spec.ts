import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTypicalsDataAccessModule } from './hcui-typicals-data-access.module';

describe('HcuiTypicalsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTypicalsDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTypicalsDataAccessModule).toBeDefined();
  });
});
