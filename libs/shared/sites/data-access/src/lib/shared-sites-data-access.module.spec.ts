import { async, TestBed } from '@angular/core/testing';
import { SharedSitesDataAccessModule } from './shared-sites-data-access.module';

describe('SharedSitesDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedSitesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedSitesDataAccessModule).toBeDefined();
  });
});
