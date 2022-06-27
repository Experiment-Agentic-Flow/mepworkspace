import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblySearchService } from '../services/assembly-search.service';
import { AssembliesDataAccessConfig } from '../config/assemblies-data-access.config';

describe('AssemblySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssemblySearchService, { provide: AssembliesDataAccessConfig, useValue: {} }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchService);
    expect(subject).toBeDefined();
  });

  describe('searchLengthCountAssemblies', () => {
    it('should make a request to the assemblies endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchWord = 'search-word';
      const assemblySearch = {
        filters: [
          {
            property: 'TradeDiscipline',
            values: ['electrical'],
          },
        ],
        search: {
          mode: 'end',
          text: searchWord,
        },
      };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('POST');
      expect(requestWrapper.request.body).toEqual(assemblySearch);
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 500;
      const searchWord = 'search-word';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=50&api-version=3`;
      httpTestingController.expectOne(expectedUrl);
    });
  });

  describe('Search Length Count Assembly', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const assemblyId = 'assembly-id';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssembly(assemblyId).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
  });
});
