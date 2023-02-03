import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { StateService } from '../application-services/state.service';
import { AssemblyLibrarySearchResponse } from '../models/AssemblyLibrarySearchResponse';

describe('AssemblyLibrarySearchService', () => {
  let state: StateService;
  beforeEach(() => {
    state = MockService(StateService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchService,
        { provide: AssemblyLibraryDataAccessConfig, useValue: {} },
        { provide: DiscoverySearchService, useFactory: () => MockService(DiscoverySearchService) },
        { provide: StateService, useValue: state },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchService);
    expect(subject).toBeDefined();
  });

  describe('getAssembliesByKeywordSearch', () => {
    it('should make a request to the API endpoint with the correct parameters and convert the results to a search response', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    
      const searchString = 'test string';
      const size = 100;
      const results = [];
      const rootFolderId = 'electricalFolderId'

      state.rootFolderId$ = of(rootFolderId);
      
      const serverResponse = <any>{
        files: [
          {
            id: '1234',
            assetName: 'assembly 1',
            assetType: 'struct',
            path: 'root/folder1/abcd-1234-defa-5678',
            downloadUrl: 'http://test',
          },
          {
            id: '5678',
            assetName: 'assembly 2',
            assetType: 'wire',
            path: 'root/folder3/abcd-1234-defa-5678',
            downloadUrl: 'http://test2',
          },
        ],
        count: 53,
      };

      const expectedResult = {
        totalItems: 53,
        items: [
          {
            assemblyId: '1234',
            name: 'assembly 1',
            assemblyType: 'struct',
            path: 'root/folder1',
            downloadUrl: 'http://test',
            components: [],
          },
          {
            assemblyId: '5678',
            name: 'assembly 2',
            assemblyType: 'wire',
            path: 'root/folder3',
            downloadUrl: 'http://test2',
            components: [],
          },
        ],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembliesByKeywordSearch(size, searchString).subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `${config.assetServiceURI}/files/search`;
      const expectedUrlWithParams = `${expectedUrl}?searchString=${encodeSearch}&size=${size}&verbose=false&rootFolderId=${rootFolderId}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
  });

  describe('getAssemblyDetails', () => {
    it(`should call getAssembly and return an assembly, then use the list of components to call the topaz service to get the component details 
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      spyOn(searchService, 'getMultipleItemsDetails').and.returnValue(
        of([
          {
            id: 'comp1',
            fittingEntryID: '503a3d7a-ca50-4218-b2fb-6962ff7154ec',
            manufacturerName: 'ERICO',
            longDescription: '1-Piece Strut Clamp - Zinc Plated',
            size: '3/4"',
            itemType: 'Clamps',
            product: '1-Piece Strut Clamp - Zinc Plated',
            measureType: 'Count',
            productLine: 'Zinc Plated Steel Strut Clamps',
            materialName: 'Steel',
            usCatalogueNumber: 'SCH16B',
            canCatalogueNumber: 'SCH16B',
            trimbleLabor: 5.1,
            laborUnit: 'C',
            laborQuantity: 100,
            usPrice: 172.62,
            canPrice: 172.62,
            netPrice: 172.62,
            pricePerUnit: 'C',
            priceQuantity: 100,
            currency: 'USD',
            fittingIDNumber: '',
            productLineId: '',
            base64Image: '',
            textMatchScore: 0,
            componentGroup: 'Hangers',
            subProductName: '',
            manufacturerId: '',
            fittingUnitsName: '',
            installType: '',
            unitPrice: 0,
            productType: 'Clamps',
          },
          {
            id: 'comp2',
            fittingEntryID: 'c562041d-7894-4996-bba7-8d31b3f23459',
            manufacturerName: 'B-Line',
            longDescription: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',
            size: '1-5/8" D',
            itemType: 'Metal Framing Channel',
            product: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',
            measureType: 'Length',
            productLine: 'Pre-Galvanized Steel Strut & Fittings',
            materialName: 'Steel',
            usCatalogueNumber: 'B24-120-GLV',
            canCatalogueNumber: 'B24-120-GLV',
            trimbleLabor: 10.0,
            laborUnit: 'C',
            laborQuantity: 100,
            usPrice: 488.0,
            canPrice: 488.0,
            netPrice: 488.0,
            pricePerUnit: 'C',
            priceQuantity: 100,
            currency: 'USD',
            fittingIDNumber: '',
            productLineId: '',
            base64Image: '',
            textMatchScore: 0,
            componentGroup: 'Hardware',
            subProductName: '',
            manufacturerId: '',
            fittingUnitsName: '',
            installType: '',
            unitPrice: 0,
            productType: 'Solid Channel',
          },
          {
            id: 'comp3',
            fittingEntryID: 'ec3b6a65-903c-4461-9c46-a9989d802429',
            manufacturerName: 'Powers Fasteners',
            longDescription: 'Stud (Wedge) Anchor - Plated Steel',
            size: '3/8-16 x 2-1/4"',
            itemType: 'Anchors',
            product: 'Stud (Wedge) Anchor - Plated Steel',
            measureType: 'Count',
            productLine: 'Plated Steel Anchors',
            materialName: 'Steel',
            usCatalogueNumber: '7410SD1',
            canCatalogueNumber: '7410SD1',
            trimbleLabor: 12.0,
            laborUnit: 'C',
            laborQuantity: 100,
            usPrice: 53.5754,
            canPrice: 53.5754,
            netPrice: 53.5754,
            pricePerUnit: 'C',
            priceQuantity: 100,
            currency: 'USD',
            fittingIDNumber: '',
            productLineId: '',
            base64Image: '',
            textMatchScore: 0,
            componentGroup: 'Hardware',
            subProductName: '',
            manufacturerId: '',
            fittingUnitsName: '',
            installType: '',
            unitPrice: 0,
            productType: 'Wedge Anchor',
          },
        ] as DiscoveryItemViewModel[])
      );
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(subject, 'getAssembly').and.returnValue(
        of({
          assemblyId: 'assembly_1',
          assemblyType: 'C',
          components: [
            {
              componentId: 'comp1',
              quantity: 1,
              frequency: 1,
            },
            {
              componentId: 'comp2',
              quantity: 2,
              frequency: 1,
            },
            {
              componentId: 'comp3',
              quantity: 3,
              frequency: 1,
            },
          ],
        })
      );

      const emits = [];
      subject.getAssemblyDetails('12345').subscribe((results) => emits.push(results));

      expect(emits[0]).toEqual({
        assemblyId: 'assembly_1',
        assemblyType: 'C',
        components: [
          {
            componentId: 'comp1',
            componentName: '3/4"',
            calculationType: 'Count',
            quantity: 1,
            frequency: 1,
            catalogNumber: 'SCH16B',
            productName: '1-Piece Strut Clamp - Zinc Plated',
            componentGroup: 'Hangers',
            productClass: 'Clamps',
            productType: 'Clamps',
            productLine: 'Zinc Plated Steel Strut Clamps',
            material: 'Steel',
            manufacturerName: 'ERICO',
            pricing: {
              provider: 'traser',
              list: 172.62,
              currency: 'USD',
              uom: 'C',
              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 5.1,
              uom: 'C',
              uomQuantity: 100,
            },
          },
          {
            componentId: 'comp2',
            componentName: '1-5/8" D',
            calculationType: 'Count',
            quantity: 2,
            frequency: 1,
            catalogNumber: 'B24-120-GLV',
            productName: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',
            componentGroup: 'Hardware',
            productLine: 'Pre-Galvanized Steel Strut & Fittings',
            productClass: 'Metal Framing Channel',
            productType: 'Solid Channel',
            manufacturerName: 'B-Line',
            material: 'Steel',
            pricing: {
              provider: 'traser',
              list: 488.0,
              currency: 'USD',
              uom: 'C',
              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 10.0,
              uom: 'C',
              uomQuantity: 100,
            },
          },
          {
            componentId: 'comp3',
            componentName: '3/8-16 x 2-1/4"',
            calculationType: 'Count',
            quantity: 3,
            frequency: 1,
            catalogNumber: '7410SD1',
            productName: 'Stud (Wedge) Anchor - Plated Steel',
            componentGroup: 'Hardware',
            productLine: 'Plated Steel Anchors',
            productClass: 'Anchors',
            productType: 'Wedge Anchor',
            manufacturerName: 'Powers Fasteners',
            material: 'Steel',
            pricing: {
              provider: 'traser',
              list: 53.5754,
              currency: 'USD',
              uom: 'C',
              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 12.0,
              uom: 'C',
              uomQuantity: 100,
            },
          },
        ],
      });
    });
  });

  describe('mapItemDetailsToAssemblyComponent', () => {
    it('should throw an error if item details is null', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      expect(() => subject.mapItemDetailsToAssemblyComponent(null, null)).toThrowError();
    });

    it('should map netPrice, pricePerUnit, currency, and priceQuantity to the pricing field', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent(
        <any>{
          id: 'test1',
          netPrice: 123,
          pricePerUnit: '456',
          priceQuantity: 789,
          currency: 'USD',
        },
        []
      );

      expect(result.pricing).toEqual(<any>{
        provider: 'traser',
        list: 123,
        uom: '456',
        uomQuantity: 789,
        currency: 'USD',
      });
    });

    it('should map netPrice, pricePerUnit, and priceQuantity to the pricing field', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent(
        <any>{
          id: 'test1',
          trimbleLabor: 123,
          laborUnit: '456',
          laborQuantity: 789,
        },
        []
      );

      expect(result.labor).toEqual(<any>{
        provider: 'accubid',
        value: 123,
        uom: '456',
        uomQuantity: 789,
      });
    });

    it('should always return calculation type count regardless of if the components measure type was length', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent(
        <any>{
          id: 'test1',
          trimbleLabor: 123,
          laborUnit: '456',
          laborQuantity: 789,
          measureType: 'Length',
        },
        []
      );

      expect(result.calculationType).toEqual('Count');
    });
  });

  describe('getAssembly', () => {
    it('should return an assembly with component outlines', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assemblyServiceURI = 'https://assembly.com';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];

      const serverResponse = <any>{
        assemblyId: '01020002-0200-0500-0001-000404070507',
        assemblyType: 'C',
        group: 'Single Supports & Drop Hangers',
        subGroup: 'Strut Clamp - Strut / Anchor (Count)',
        name: '1" EMT Strut Clamp to Strut on Concrete',
        continent: 'NA',
        countryCodes: ['US'],
        tradeDisciplines: ['Electrical'],
        components: [
          {
            componentId: '503a3d7a-ca50-4218-b2fb-6962ff7154ec',
            quantity: 1,
            frequency: 1,
          },
          {
            componentId: 'c562041d-7894-4996-bba7-8d31b3f23459',
            quantity: 0.2,
            frequency: 1,
          },
          {
            componentId: 'ec3b6a65-903c-4461-9c46-a9989d802429',
            quantity: 1,
            frequency: 1,
          },
        ],
      };

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembly('Test_id').subscribe((result) => results.push(result));

      const expectedUrl = `${config.assemblyServiceURI}/assembly/Test_id`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(serverResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('pruneAssemblyFolderPath', () => {
    it('should not trim anything if "assemblies/" or "/" does not exist in the string', () => {
      const testPath = 'testpath-path-to-test';
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const result = subject.pruneAssemblyFolderPath(testPath);

      expect(result).toEqual(testPath);
    });

    it('should trim "assemblies/" and anything preceding if found', () => {
      const testPath = 'testpathstart/assemblies/expected-result';
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const result = subject.pruneAssemblyFolderPath(testPath);

      expect(result).toEqual('expected-result');
    });

    it('should trim everything after and including the final backslash', () => {
      const testPath = 'testpathstart/expected-result/guid-guid-guid-guid';
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const result = subject.pruneAssemblyFolderPath(testPath);

      expect(result).toEqual('testpathstart/expected-result');
    });

    it('should trim everything after and including the final backslash, in addition to removing "assemblies/" and before, if string has backslash after "assemblies/"', () => {
      const testPath = 'testpathstart/assemblies/expected-result/guid-guid-guid-guid';
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const result = subject.pruneAssemblyFolderPath(testPath);

      expect(result).toEqual('expected-result');
    });
  });
});
