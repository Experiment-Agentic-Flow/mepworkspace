import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedSitesUiModule } from './shared-sites-ui.module';

describe('SharedSitesUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedSitesUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedSitesUiModule).toBeDefined();
  });
});
