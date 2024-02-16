import { TestBed } from '@angular/core/testing';
import { SharedPlatformProjectsDataAccessModule } from './shared-platform-projects-data-access.module';

describe('SharedPlatformProjectsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedPlatformProjectsDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedPlatformProjectsDataAccessModule).toBeDefined();
  });
});
