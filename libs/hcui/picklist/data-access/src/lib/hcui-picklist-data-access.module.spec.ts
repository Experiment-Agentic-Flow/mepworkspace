import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiPicklistDataAccessModule } from './hcui-picklist-data-access.module';

describe('HcuiPicklistDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPicklistDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPicklistDataAccessModule).toBeDefined();
  });
});
