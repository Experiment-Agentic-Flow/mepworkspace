import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorSharedLegacyUiModule } from './shared-content-distributor-shared-ui.module';

describe('SharedContactsUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorSharedLegacyUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentDistributorSharedLegacyUiModule).toBeDefined();
  });
});
