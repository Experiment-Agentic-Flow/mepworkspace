import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DiscoveryAssemblySearchService } from '../services/assembly-search.service';
import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';

describe('DiscoveryAssemblySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DiscoveryAssemblySearchService, { provide: DiscoveryDataAccessConfig, useValue: {} }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryAssemblySearchService);
    expect(subject).toBeDefined();
  });

  describe('Search', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazAssemblyCloudURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchWord = 'search-word';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DiscoveryAssemblySearchService);
      subject.search(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${config.topazAssemblyCloudURI}/assembly/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${searchWord}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
      expect(requestWrapper.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should encode the specified search word so it can be safely sent as a query parameter', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazAssemblyCloudURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchWord = '2 x 4 4-Lamp + T-Bar (#12/2C)';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DiscoveryAssemblySearchService);
      subject.search(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${
        config.topazAssemblyCloudURI
      }/assembly/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${'2%20x%204%204-Lamp%20+%20T-Bar%20(%2312/2C)'}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });

    ['\'', '"', ':', ';', ',', '^', '*', '|', '[', ']', '<', '>', '='].forEach((testCharacter) => {
      it(`should strip unsupported character ${testCharacter} from the specified search text`, () => {
        const config = TestBed.inject(DiscoveryDataAccessConfig);
        config.topazAssemblyCloudURI = 'https://topaz.com/assembly';
        const pageNumber = 1;
        const pageSize = 50;
        const searchWord = `4-Lamp(${testCharacter})`;
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject = TestBed.inject(DiscoveryAssemblySearchService);
        subject.search(pageNumber, pageSize, searchWord).subscribe();

        const expectedUrl = `${
          config.topazAssemblyCloudURI
        }/assembly/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${'4-Lamp()'}&api-version=3`;
        const requestWrapper = httpTestingController.expectOne(expectedUrl);
        expect(requestWrapper.request.method).toEqual('GET');
      });
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazAssemblyCloudURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 500;
      const searchWord = 'search-word';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DiscoveryAssemblySearchService);
      subject.search(pageNumber, pageSize, searchWord).subscribe();

      const expectedUrl = `${
        config.topazAssemblyCloudURI
      }/assembly/StaticAssemblies?pageNumber=${pageNumber}&pageSize=${50}&searchText=${searchWord}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
  });

  describe('SearchAssembly', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const config = TestBed.inject(DiscoveryDataAccessConfig);
      config.topazAssemblyCloudURI = 'https://topaz.com/assembly';
      const assemblyId = 'assembly-id';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DiscoveryAssemblySearchService);
      subject.searchAssembly(assemblyId).subscribe();

      const expectedUrl = `${config.topazAssemblyCloudURI}/assembly/StaticAssemblies/${assemblyId}?api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
  });
});
