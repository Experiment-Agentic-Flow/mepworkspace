import { TestBed } from '@angular/core/testing';
import { MockProviderService } from './services/mock-provider.service';
import { mockProductData, MockProductData } from './mock-data';

describe('MockProviderService', () => {

  beforeEach(() => {
    const mockProviderService = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [ 
        MockProviderService
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(MockProviderService);
    expect(subject).toBeDefined();
  });

  it('should return all results when no search keyword is specified', () => {
    const subject = TestBed.get(MockProviderService) as MockProviderService;
    const emits = [];
    subject.searchProducts().subscribe(results => emits.push(results));

    expect(emits[0]).toEqual(mockProductData);
  });

  it('should return filtered results set when a search keyword is specified', () => {
    const subject = TestBed.get(MockProviderService) as MockProviderService;
    let searchResults: MockProductData[];
    subject.searchProducts('Pipe').subscribe(results => searchResults = results);

    expect(searchResults.every(x => x.description.indexOf('Pipe') >= 0)).toBeTruthy();
  });
});