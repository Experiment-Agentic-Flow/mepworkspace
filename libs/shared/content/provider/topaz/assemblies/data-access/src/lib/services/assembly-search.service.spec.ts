import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblySearchService } from '../services/assembly-search.service';
import { AssembliesDataAccessConfig } from '../config/assemblies-data-access.config';
import { AssemblySearchFilter } from '../../../../model/src';
import { ClassificationsResponse } from '@hcworkspace/shared/content/provider/model';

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

  describe('Search Length Count Assemblies', () => {
    it('should make a request to the assemblies endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const searchOptions = {
        filters: [
          {
            property: 'TradeDiscipline',
            values: ['electrical'],
          },
        ],
        search: {
          mode: 'end',
          text: 'search-word',
        },
      };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchOptions).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('POST');
      expect(requestWrapper.request.body).toEqual(searchOptions);
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 500;
      const searchOptions = {
        filters: [
          {
            property: 'TradeDiscipline',
            values: ['electrical'],
          },
        ],
        search: {
          mode: 'end',
          text: 'search-word',
        },
      };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchOptions).subscribe();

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

  describe('Assembly Classifications', () => {
    it('should send request to retrieve the assembly classifications using the specified filters', () => {
      const searchOptions = <AssemblySearchFilter>{
        filters: [
          {
            property: 'Continent',
            values: ['NA'],
          },
          {
            property: 'TradeDiscipline',
            values: ['electrical'],
          },
        ],
      };
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 1000;
      const subject = TestBed.inject(AssemblySearchService);
      const emits = [];

      subject.assemblyClassifications('classification', searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${config.topazAssembliesURI}/AssemblyClassifications?classifyBy=classification&pageNumber=${pageNumber}&pageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedURL);
      const expectedResult = <ClassificationsResponse>{};
      testRequest.flush(expectedResult);

      expect(emits[0]).toEqual(expectedResult);
      expect(testRequest.request.url).toEqual(expectedURL);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(searchOptions);
    });
  });

  describe('Assembly Views', () => {
    it('should make a request to the assembly views endpoint with the correct paramaters', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 50;
      const filters = [
        {
          property: 'TradeDiscipline',
          values: ['electrical'],
        },
      ];
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.assemblyViews(pageNumber, pageSize, filters).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('POST');
      expect(requestWrapper.request.body).toEqual({ filters });
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const config = TestBed.inject(AssembliesDataAccessConfig);
      config.topazAssembliesURI = 'https://topaz.com/assembly';
      const pageNumber = 1;
      const pageSize = 500;
      const filters = [
        {
          property: 'TradeDiscipline',
          values: ['electrical'],
        },
      ];
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.assemblyViews(pageNumber, pageSize, filters).subscribe();

      const expectedUrl = `${config.topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=50&api-version=3`;
      httpTestingController.expectOne(expectedUrl);
    });
  });
});
