import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';

describe('AssemblyLibrarySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssemblyLibrarySearchService, { provide: AssemblyLibraryDataAccessConfig, useValue: {} }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchService);
    expect(subject).toBeDefined();
  });

  describe('searchLengthCountAssemblies', () => {
    it('should return mock data', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const emits = <any>[];
      subject.searchLengthCountAssemblies(0, 0, "").subscribe((searchResults) => emits.push(searchResults));
     
      expect(emits[0]).toEqual({
        pageNumber: 1,
        pageSize: 4,
        sort: [],
        itemCount: 4,
        totalPages: 1,
        totalItems: 4,
        items: [
          {
            assemblyId: "01020002-0200-0500-0001-000404070602",        
            name: "3\" EMT Strut Clamp to Strut on Concrete",
            assemblyType: "",
            components: []
          },
          {
            assemblyId: "01020002-0200-0500-0001-000404070607",
            name: "1\" RMC Strut Clamp to Strut on Concrete",
            assemblyType: "",       
            components: []
          },
          {
            assemblyId:"01020002-0200-0500-0001-000404070604",
            name: "4\" EMT Strut Clamp to Strut on Concrete",
            assemblyType: "",
            components: []
          },
          {
            assemblyId: "01020002-0200-0500-0001-000404070507",
            name: "1\" EMT Strut Clamp to Strut on Concrete",
            assemblyType: "",
            components: []
          }
        ]
      });
    });
  });

  describe('Search Length Count Assembly', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assemblyLibraryAssembliesURI = 'https://assemblylibrary.com/assembly';
      const assemblyId = 'assembly-id';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.searchLengthCountAssembly(assemblyId).subscribe();

      const expectedUrl = `${config.assemblyLibraryAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
  });
});
