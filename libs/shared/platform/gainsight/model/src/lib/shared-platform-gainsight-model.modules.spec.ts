import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedPlatformGainsightModelModule } from './shared-platform-gainsight-model.module';

describe('SharedPlatformGainsightModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedPlatformGainsightModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedPlatformGainsightModelModule).toBeDefined();
  });
});
