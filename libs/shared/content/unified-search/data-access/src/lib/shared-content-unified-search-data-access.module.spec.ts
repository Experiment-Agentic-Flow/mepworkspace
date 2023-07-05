import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentUnifiedSearchDataAccessModule } from './shared-content-unified-search-data-access.module';

describe('SharedContentUnifiedSearchDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentUnifiedSearchDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentUnifiedSearchDataAccessModule).toBeDefined();
  });
});
