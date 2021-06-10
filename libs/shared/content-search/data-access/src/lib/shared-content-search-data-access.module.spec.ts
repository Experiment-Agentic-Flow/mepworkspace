import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentSearchDataAccessModule } from './shared-content-search-data-access.module';

describe('SharedContentSearchDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentSearchDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentSearchDataAccessModule).toBeDefined();
  });
});
