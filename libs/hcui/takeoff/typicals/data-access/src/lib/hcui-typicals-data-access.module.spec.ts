import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTypicalsDataAccessModule } from '@hcworkspace/hcui/takeoff/typicals/data-access';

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
