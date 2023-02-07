import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedProjectsDesktopUiProjectsModelModule } from './spdui-projects-model.module';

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
