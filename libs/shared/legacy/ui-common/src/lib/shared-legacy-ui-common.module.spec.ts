import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLegacyUiCommonModule } from './ui-common.module';

describe('SharedLegacyUiCommonModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedLegacyUiCommonModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedLegacyUiCommonModule).toBeDefined();
  });
});
