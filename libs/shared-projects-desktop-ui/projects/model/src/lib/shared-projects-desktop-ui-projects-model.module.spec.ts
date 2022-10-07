import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedProjectsDesktopUiProjectsModelModule } from './shared-projects-desktop-ui-projects-model.module';

describe('SharedProjectsDesktopUiProjectsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedProjectsDesktopUiProjectsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedProjectsDesktopUiProjectsModelModule).toBeDefined();
  });
});
