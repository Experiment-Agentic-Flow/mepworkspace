import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiSharedLegacyUiModule } from './hcui-shared-ui.module';

describe('HcuiSharedLegacyUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSharedLegacyUiModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSharedLegacyUiModule).toBeDefined();
  });
});
