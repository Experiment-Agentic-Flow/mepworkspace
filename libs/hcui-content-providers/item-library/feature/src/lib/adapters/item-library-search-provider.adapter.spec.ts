import { TestBed } from "@angular/core/testing";
import { ItemLibrarySearchProvider } from "./item-library-search-provider.adapter";
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ItemLibrarySearchProvider', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ItemLibrarySearchProvider]});
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibrarySearchProvider);
    expect(subject).toBeDefined();
  });
});
