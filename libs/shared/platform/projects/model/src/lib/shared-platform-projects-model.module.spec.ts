import { TestBed } from '@angular/core/testing';
import { SharedPlatformProjectsModelModule } from './shared-platform-projects-model.module';

describe('SharedPlatformProjectsModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedPlatformProjectsModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedPlatformProjectsModelModule).toBeDefined();
  });
});
