import { async, TestBed } from '@angular/core/testing';
import { ShareContentSearchDataAccessModule } from './share-content-search-data-access.module';

describe('ShareContentSearchDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ShareContentSearchDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ShareContentSearchDataAccessModule).toBeDefined();
  });
});
