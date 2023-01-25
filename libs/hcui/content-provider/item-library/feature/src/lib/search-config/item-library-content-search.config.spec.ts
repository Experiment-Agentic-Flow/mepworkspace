import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemLibrarySearchConfig } from './item-library-content-search.config';

describe('ItemLibrarySearchConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ItemLibrarySearchConfig],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibrarySearchConfig);
    expect(subject).toBeDefined();
  });
});
