import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AssemblySearchService } from '../services/assembly-search.service';

describe('AssemblySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchService
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchService);
    expect(subject).toBeDefined();
  });

  it('should perform search on the mock assembly content' , () => {
    const subject = TestBed.inject(AssemblySearchService);
    const emits = [];

    subject.search({searchWords: 'Service'}).subscribe(searchResults => emits.push(searchResults));

    expect(emits[0].length).toBeGreaterThan(0);
  })
});
