import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLegacyUiModule } from './shared-legacy-ui.module';

describe('SharedLegacyUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedLegacyUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedLegacyUiModule).toBeDefined();
  });
});
