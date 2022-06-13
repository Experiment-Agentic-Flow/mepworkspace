import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLegacyUtilsCommonModule } from './shared-legacy-utils-common.module';

xdescribe('SharedLegacyUtilsCommonModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedLegacyUtilsCommonModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedLegacyUtilsCommonModule).toBeDefined();
  });
});
