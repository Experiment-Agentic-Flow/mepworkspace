import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedSitesDataAccessModule } from './shared-sites-data-access.module';

describe('SharedSitesDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedSitesDataAccessModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedSitesDataAccessModule).toBeDefined();
  });
});
