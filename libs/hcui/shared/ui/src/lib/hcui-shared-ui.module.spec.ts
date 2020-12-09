import { async, TestBed } from '@angular/core/testing';
import { HcuiSharedUiModule } from './hcui-shared-ui.module';

describe('HcuiSharedUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSharedUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSharedUiModule).toBeDefined();
  });
});
