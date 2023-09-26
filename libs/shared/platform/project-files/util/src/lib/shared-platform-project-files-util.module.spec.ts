import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedPlatformProjectFilesUtilModule } from './shared-platform-project-files-util.module';

describe('SharedPlatformProjectFilesUtilModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedPlatformProjectFilesUtilModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedPlatformProjectFilesUtilModule).toBeDefined();
  });
});
