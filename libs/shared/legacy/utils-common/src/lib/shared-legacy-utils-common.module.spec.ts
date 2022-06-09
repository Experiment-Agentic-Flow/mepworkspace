import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedSharedLegacyUtilsCommonModule } from './shared-legacy-utils-common.module';

xdescribe('SharedSharedLegacyUtilsCommonModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedSharedLegacyUtilsCommonModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedSharedLegacyUtilsCommonModule).toBeDefined();
  });
});
