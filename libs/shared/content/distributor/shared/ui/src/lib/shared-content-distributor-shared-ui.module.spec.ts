import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentDistributorSharedUiModule } from './shared-content-distributor-shared-ui.module';

describe('SharedContactsUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentDistributorSharedUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContentDistributorSharedUiModule).toBeDefined();
  });
});
