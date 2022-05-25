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

  describe('searchAssemblies', () => {
    it('should make a request to the staticAssemblies endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssemblyURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchWord = 'search-word';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchAssemblies(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${config.topazAssemblyURI}/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${searchWord}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });

    it('should encode the specified search word so it can be safely sent as a query parameter', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssemblyURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchWord = '2 x 4 4-Lamp + T-Bar (#12/2C)';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchAssemblies(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${
        config.topazAssemblyURI
      }/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${'2%20x%204%204-Lamp%20+%20T-Bar%20(%2312/2C)'}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });

    ["'", '"', ':', ';', ',', '^', '*', '|', '[', ']', '<', '>', '='].forEach((testCharacter) => {
      it(`should strip unsupported character ${testCharacter} from the specified search text`, () => {
        const config = TestBed.inject(AssembliesDataAccessConfig);
        config.topazAssemblyURI = 'https://topaz.com/assembly';
        const pageNumber = 1;
        const pageSize = 50;
        const searchWord = `4-Lamp(${testCharacter})`;
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject = TestBed.inject(AssemblySearchService);
        subject.searchAssemblies(pageNumber, pageSize, searchWord).subscribe();

        const expectedUrl = `${
          config.topazAssemblyURI
        }/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${'4-Lamp()'}&api-version=3`;
        const requestWrapper = httpTestingController.expectOne(expectedUrl);
        expect(requestWrapper.request.method).toEqual('GET');
      });
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssemblyURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 500;
      const searchWord = 'search-word';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchAssemblies(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${
        config.topazAssemblyURI
      }/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${50}&searchText=${searchWord}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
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

  describe('SearchAssembly', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssemblyURI = 'https://topaz.com/assembly';
      const assemblyId = 'assembly-id';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchAssembly(assemblyId).subscribe();

      const expectedUrl = `${config.topazAssemblyURI}/StaticAssemblies/${assemblyId}?api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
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
