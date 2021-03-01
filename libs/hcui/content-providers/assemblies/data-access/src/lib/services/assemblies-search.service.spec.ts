import { AssemblyDetails } from './../models/assembly-details.model';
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

    const assemblyId = '5555';
    subject.getAssemblyDetails(assemblyId).subscribe((assemblyDetails) => emits.push(assemblyDetails));

    //expected Data which is in the mockData files. When service will be called, return data should be mocked also
    const expectedAssemblyDetails: AssemblyDetails = {
      id: assemblyId,
      assemblyName: '400A 480V SERVICE',
      items: [
        <any>{
          id: '8',
          itemDescription: 'Fire test 8',
          total: 0,
          quantity: 5,
        },
        <any>{
          id: '4',
          itemDescription: 'Safety Control 4',
          total: 0,
          quantity: 9,
        },
      ],
    };

    const result = emits[0];
    expect(result).toBeDefined();
    expect(result.id).toEqual(expectedAssemblyDetails.id);
    expect(result.assemblyName).toEqual(expectedAssemblyDetails.assemblyName);
    expect(result.items).toBeDefined();
    expect(result.items).toEqual(expectedAssemblyDetails.items);
  });
});
