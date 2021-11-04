import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedFeatureFlagsDataAccessModule } from './shared-feature-flags-data-access.module';

describe('SharedFeatureFlagsDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedFeatureFlagsDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedFeatureFlagsDataAccessModule).toBeDefined();
  });
});
