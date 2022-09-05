import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedSitesModelModule } from './shared-sites-model.module';

describe('SharedSitesModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedSitesModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedSitesModelModule).toBeDefined();
  });
});
