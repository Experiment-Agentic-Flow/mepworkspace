import { TestBed } from '@angular/core/testing';
import { mockProductData, MockProductData } from './mock-data';
import { MockContentService } from './mock-content.service';

describe('MockContentService', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        MockContentService
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(MockContentService);
    expect(subject).toBeDefined();
  });

  it('should return all results when no search keyword is specified', () => {
    const subject = TestBed.inject(MockContentService) as MockContentService;
    const emits = [];
    subject.searchProducts().subscribe(results => emits.push(results));

    expect(emits[0]).toEqual(mockProductData);
  });

  it('should return filtered results set when a search keyword is specified', () => {
    const subject = TestBed.inject(MockContentService) as MockContentService;
    let searchResults: MockProductData[];
    subject.searchProducts('Pipe').subscribe(results => searchResults = results);

    expect(searchResults.every(x => x.description.indexOf('Pipe') >= 0)).toBeTruthy();
  });
});
