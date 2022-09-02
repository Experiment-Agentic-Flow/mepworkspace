import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLegacyUtilModule } from './shared-legacy-util.module';

describe('SharedLegacyUtilModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedLegacyUtilModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedLegacyUtilModule).toBeDefined();
  });
});
