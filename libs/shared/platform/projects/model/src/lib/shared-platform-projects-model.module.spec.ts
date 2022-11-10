import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedPlatformProjectsModelModule } from './shared-platform-projects-model.module';

describe('SharedPlatformProjectsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedPlatformProjectsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedPlatformProjectsModelModule).toBeDefined();
  });
});
