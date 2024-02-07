import { TestBed } from '@angular/core/testing';
import { SharedPlatformProjectFilesDataAccessModule } from './shared-platform-project-files-data-access.module';

describe('SharedPlatformProjectFilesDataAccess', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedPlatformProjectFilesDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedPlatformProjectFilesDataAccessModule).toBeDefined();
  });
});
