import { async, TestBed } from '@angular/core/testing';
import { HcuiAdminpicklistModule } from './hcui-adminpicklist.module';

describe('HcuiAdminpicklistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiAdminpicklistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiAdminpicklistModule).toBeDefined();
  });
});
