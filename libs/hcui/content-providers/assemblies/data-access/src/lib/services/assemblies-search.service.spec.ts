import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AssembliesSearchService } from '../services/assemblies-search.service';

describe('AssembliesSearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesSearchService],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    expect(subject).toBeDefined();
  });

  it('should perform search on the mock assembly content', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    const emits = [];

    subject.search({ searchWords: 'Service' }).subscribe((searchResults) => emits.push(searchResults));

    expect(emits[0].length).toBeGreaterThan(0);
  });

  it('should return the details of selected assembly', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    const emits = [];

    subject.getAssemblyDetails('42336').subscribe((assemblyDetails) => emits.push(assemblyDetails));

    expect(emits[0]).toEqual({ id: '42336', assemblyName: '100A 480V SERVICE' });
  });
});
