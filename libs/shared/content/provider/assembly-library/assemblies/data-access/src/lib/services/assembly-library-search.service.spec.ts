import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import {
  LaborData,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
  PricingData,
} from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '../application-services/state.service';

describe('AssemblyLibrarySearchService', () => {
  let stateService: StateService;
  beforeEach(() => {
    stateService = MockService(StateService, {
      featureFlag_CT_TrimbleCreatorReplacement$: of(false),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchService,
        { provide: AssemblyLibraryDataAccessConfig, useValue: {} },
        { provide: DiscoverySearchService, useFactory: () => MockService(DiscoverySearchService) },
        { provide: StateService, useValue: stateService },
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
      const pageNumber = 1;
      const size = 100;
      const results = [];
      const rootFolderPath = 'Electrical';
      const rootFolderId = 'electricalFolderId';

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
      spyOn(subject, 'getRootFolders')
        .withArgs(rootFolderPath)
        .and.returnValue(
          of([{ id: rootFolderId, name: 'Electrical', path: 'Electrical' }] as AssemblyLibraryFolderResponse[])
        );
      subject
        .getAssembliesByKeywordSearch(rootFolderPath, pageNumber, size, searchString)
        .subscribe((result) => results.push(result));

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

    it('should make a request to the new WorkbenchAPI endpoint with the correct parameters and convert the results to a search response', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assemblyServiceURI = 'https://assemblyService.com/assembly';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];
      const rootFolderPath = 'Electrical';
      const rootFolderId = 'electricalFolderId';

      const serverResponse = <any>{
        items: [
          {
            id: '1234',
            description: 'assembly 1',
            listId: 'listid',
          },
          {
            id: '5678',
            description: 'assembly 2',
            listId: 'listid',
          },
        ],
        itemCount: 53,
      };

      const expectedResult = {
        totalItems: 53,
        items: [
          {
            assemblyId: '1234',
            name: 'assembly 1',
            assemblyType: '',
            path: '',
            downloadUrl: '',
            components: [],
          },
          {
            assemblyId: '5678',
            name: 'assembly 2',
            assemblyType: '',
            path: '',
            downloadUrl: '',
            components: [],
          },
        ],
      } as AssemblyLibrarySearchResponse;

      stateService.featureFlag_CT_TrimbleCreatorReplacement$ = of(true);      

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(subject, 'getRootFolders')
        .withArgs(rootFolderPath)
        .and.returnValue(
          of([{ id: rootFolderId, name: 'Electrical', path: 'Electrical' }] as AssemblyLibraryFolderResponse[])
        );
      subject
        .getAssembliesByKeywordSearch(rootFolderPath, pageNumber, size, searchString)
        .subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `${config.assemblyServiceURI}/Assemblies/search`;
      const expectedUrlWithParams = `${expectedUrl}?description=${encodeSearch}&pageNumber=${pageNumber}&pageSize=${size}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });


    it('should make a request to the API endpoint with the correct parameters and convert the multiple results to a search response', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];
      const rootFolderPath = ['Electrical', 'Mechanical'];

      const serverElectricalResponse = <any>{
        files: [
          {
            id: '1234',
            assetName: 'assembly 1',
            assetType: 'struct',
            path: 'root/electrical/abcd-1234-defa-5678',
            downloadUrl: 'http://test',
          },
          {
            id: '5678',
            assetName: 'assembly 2',
            assetType: 'wire',
            path: 'root/electrical/abcd-1234-defa-5678',
            downloadUrl: 'http://test2',
          },
        ],
        count: 2,
      };

      const serverMechanicalResponse = <any>{
        files: [
          {
            id: '2',
            assetName: 'assembly 1',
            assetType: 'struct',
            path: 'root/mechanical/abcd-1234-defa-5678',
            downloadUrl: 'http://test',
          },
          {
            id: '3',
            assetName: 'assembly 2',
            assetType: 'wire',
            path: 'root/mechanical/abcd-1234-defa-5678',
            downloadUrl: 'http://test2',
          },
        ],
        count: 2,
      };

      const expectedResult = {
        totalItems: 4,
        items: [
          {
            assemblyId: '1234',
            name: 'assembly 1',
            assemblyType: 'struct',
            path: 'root/electrical',
            downloadUrl: 'http://test',
            components: [],
          },
          {
            assemblyId: '5678',
            name: 'assembly 2',
            assemblyType: 'wire',
            path: 'root/electrical',
            downloadUrl: 'http://test2',
            components: [],
          },
          {
            assemblyId: '2',
            name: 'assembly 1',
            assemblyType: 'struct',
            path: 'root/mechanical',
            downloadUrl: 'http://test',
            components: [],
          },
          {
            assemblyId: '3',
            name: 'assembly 2',
            assemblyType: 'wire',
            path: 'root/mechanical',
            downloadUrl: 'http://test2',
            components: [],
          },
        ],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(subject, 'getRootFolders')
        .withArgs(rootFolderPath)
        .and.returnValue(
          of([
            { id: 'root-folder-id-1', name: 'Electrical', path: 'Electrical' },
            { id: 'root-folder-id-2', name: 'Mechanical', path: 'Mechanical' },
          ] as AssemblyLibraryFolderResponse[])
        );
      subject
        .getAssembliesByKeywordSearch(rootFolderPath, pageNumber, size, searchString)
        .subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const url = `${config.assetServiceURI}/files/search`;
      const testElectricalRequest = httpTestingController.expectOne(
        `${url}?searchString=${encodeSearch}&size=${size}&verbose=false&rootFolderId=root-folder-id-1`
      );
      testElectricalRequest.flush(serverElectricalResponse);
      const testMechanicalRequest = httpTestingController.expectOne(
        `${url}?searchString=${encodeSearch}&size=${size}&verbose=false&rootFolderId=root-folder-id-2`
      );
      testMechanicalRequest.flush(serverMechanicalResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);
    });
  });

  describe('getRootFolders', () => {
    it('should get root folders based on the path', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const rootFolderPath = 'Electrical';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          path: 'Electrical',
          name: 'Electrical',
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders(rootFolderPath).subscribe((response) => emits.push(response));

      const expectedUrl = `${config.assetServiceURI}/folders/root-folders`;
      const expectedUrlWithParams = `${expectedUrl}?SubFolders=${rootFolderPath}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual(rootFolders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
    it('should get root folders for multiple root path', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const rootFolderPath = ['Electrical', 'Mechanical'];
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-2',
          path: 'Mechanical',
          name: 'Mechanical',
        },
        {
          id: 'id-1',
          path: 'Electrical',
          name: 'Electrical',
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders(rootFolderPath).subscribe((response) => emits.push(response));

      const expectedUrl = `${config.assetServiceURI}/folders/root-folders`;
      const expectedUrlWithParams = `${expectedUrl}?SubFolders=Electrical&SubFolders=Mechanical`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual([
        {
          id: 'id-1',
          path: 'Electrical',
          name: 'Electrical',
        },
        {
          id: 'id-2',
          path: 'Mechanical',
          name: 'Mechanical',
        },
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
  });

  describe('getFoldersByParentId', () => {
    it('should get folders by the parent id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const parentId = 'parent-id-1';
      const folders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          path: 'path-1',
          name: 'name-1',
        },
        {
          id: 'id-2',
          path: 'path-2',
          name: 'name-2',
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getFoldersByParentId(parentId).subscribe((response) => emits.push(response));

      const expectedUrl = `${config.assetServiceURI}/folders/${parentId}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(folders);

      expect(emits[0]).toEqual(folders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getAssemblies', () => {
    it('should get first page assemblies by folder id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const folderId = 'folder-id-1';
      const pageSize = 1;
      const pageNumber = 1;
      const assembliesResponse = [
        {
          id: 'id-1',
          assetName: 'asset-name-1',
          assetType: 'asset-type-1',
          path: 'assemblies/path-1',
          downloadUrl: 'download-url-1',
        },
        {
          id: 'id-2',
          assetName: 'asset-name-2',
          assetType: 'asset-type-2',
          path: 'assemblies/path-2',
          downloadUrl: 'download-url-2',
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(folderId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `${config.assetServiceURI}/files/folder/${folderId}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-1',
            name: 'asset-name-1',
            assemblyType: 'asset-type-1',
            path: 'path-1',
            downloadUrl: 'download-url-1',
            components: [],
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should get second page assemblies by folder id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const folderId = 'folder-id-1';
      const pageSize = 1;
      const pageNumber = 2;
      const assembliesResponse = [
        {
          id: 'id-1',
          assetName: 'asset-name-1',
          assetType: 'asset-type-1',
          path: 'assemblies/path-1',
          downloadUrl: 'download-url-1',
        },
        {
          id: 'id-2',
          assetName: 'asset-name-2',
          assetType: 'asset-type-2',
          path: 'assemblies/path-2',
          downloadUrl: 'download-url-2',
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(folderId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `${config.assetServiceURI}/files/folder/${folderId}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-2',
            name: 'asset-name-2',
            assemblyType: 'asset-type-2',
            path: 'path-2',
            downloadUrl: 'download-url-2',
            components: [],
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getAssemblyDetails', () => {
    it(`should call getAssembly and return an assembly, then use the list of components to call the topaz service to get the component details
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      spyOn(searchService, 'getMultipleItemsDetails').and.returnValue(
        of([
          {
            componentId: 'comp1',
            product: {
              name: '1-Piece Strut Clamp - Zinc Plated',
              manufacturerName: 'ERICO',
              description: '1-Piece Strut Clamp - Zinc Plated',

              class: 'Clamps',
              line: 'Zinc Plated Steel Strut Clamps',
              type: 'Clamps',
            },
            componentName: '',
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: 'SCH16B' },
            componentGroup: 'Hangers',
            unitPrice: 0,
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 5.1, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 172.62,
                  uomQuantity: 100,

                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp2',
            product: {
              name: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',
              manufacturerName: 'B-Line',
              description: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',

              class: 'Metal Framing Channel',
              line: 'Pre-Galvanized Steel Strut & Fittings',
              type: 'Solid Channel',
            },
            componentName: 'NULL',
            attributes: { measureType: 'Length', material: 'Steel' },
            references: { catalogNumber: 'B24-120-GLV' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 10.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 488.0,
                  uomQuantity: 100,

                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp3',
            product: {
              name: 'Stud (Wedge) Anchor - Plated Steel',
              manufacturerName: 'Powers Fasteners',
              description: 'Stud (Wedge) Anchor - Plated Steel',

              class: 'Anchors',
              line: 'Plated Steel Anchors',
              type: 'Wedge Anchor',
            },
            componentName: '3/8-16 x 2-1/4"',
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: '7410SD1' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 12.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 53.5754,

                  uomQuantity: 100,
                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp4',
            product: {
              name: 'Stud (Wedge) Anchor - Plated Steel',
              manufacturerName: 'Powers Fasteners',
              description: 'Stud (Wedge) Anchor - Plated Steel',

              class: 'Anchors',
              line: 'Plated Steel Anchors',
              type: 'Wedge Anchor',
            },
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: '7410SD1' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 12.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 53.5754,

                  uomQuantity: 100,
                  currencyCode: 'USD',
                },
              },
            ],
          },
        ] as DiscoveryItemResponse[])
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
            {
              componentId: 'comp4',
              quantity: 4,
              frequency: 1,
            },
          ],
        } as LengthCountAssemblyDetail)
      );

      const emits = [];
      subject.getAssemblyDetails('12345').subscribe((results) => emits.push(results));

      expect(emits[0]).toEqual({
        assemblyId: 'assembly_1',
        assemblyType: 'C',
        components: [
          {
            componentId: 'comp1',
            componentName: 'No Size',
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 5.1,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 5.1 },
            },
          },
          {
            componentId: 'comp2',
            componentName: 'No Size',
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 10.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 10.0 },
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 12.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0 },
            },
          },
          {
            componentId: 'comp4',
            componentName: 'No Size',
            calculationType: 'Count',
            quantity: 4,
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 12.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0 },
            },
          },
        ],
      });
    });
  });

  describe('loadAssemblyComponentDetails', () => {
    it(`should call loadAssemblyComponentDetails and fix up the assembly components by calling the topaz service to get the component details
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      spyOn(searchService, 'getMultipleItemsDetails').and.returnValue(
        of([
          {
            componentId: 'comp1',
            product: {
              name: '1-Piece Strut Clamp - Zinc Plated',
              manufacturerName: 'ERICO',
              description: '1-Piece Strut Clamp - Zinc Plated',

              class: 'Clamps',
              line: 'Zinc Plated Steel Strut Clamps',
              type: 'Clamps',
            },
            componentName: '',
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: 'SCH16B' },
            componentGroup: 'Hangers',
            unitPrice: 0,
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 5.1, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 172.62,
                  uomQuantity: 100,

                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp2',
            product: {
              name: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',
              manufacturerName: 'B-Line',
              description: '1-5/8" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10\' Lengths',

              class: 'Metal Framing Channel',
              line: 'Pre-Galvanized Steel Strut & Fittings',
              type: 'Solid Channel',
            },
            componentName: 'NULL',
            attributes: { measureType: 'Length', material: 'Steel' },
            references: { catalogNumber: 'B24-120-GLV' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 10.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 488.0,
                  uomQuantity: 100,

                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp3',
            product: {
              name: 'Stud (Wedge) Anchor - Plated Steel',
              manufacturerName: 'Powers Fasteners',
              description: 'Stud (Wedge) Anchor - Plated Steel',

              class: 'Anchors',
              line: 'Plated Steel Anchors',
              type: 'Wedge Anchor',
            },
            componentName: '3/8-16 x 2-1/4"',
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: '7410SD1' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 12.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 53.5754,

                  uomQuantity: 100,
                  currencyCode: 'USD',
                },
              },
            ],
          },
          {
            componentId: 'comp4',
            product: {
              name: 'Stud (Wedge) Anchor - Plated Steel',
              manufacturerName: 'Powers Fasteners',
              description: 'Stud (Wedge) Anchor - Plated Steel',

              class: 'Anchors',
              line: 'Plated Steel Anchors',
              type: 'Wedge Anchor',
            },
            attributes: { measureType: 'Count', material: 'Steel' },
            references: { catalogNumber: '7410SD1' } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 12.0, uomQuantity: 100 } },
              {
                provider: 'traser',
                data: {},
                pricing: {
                  list: 53.5754,

                  uomQuantity: 100,
                  currencyCode: 'USD',
                },
              },
            ],
          },
        ] as DiscoveryItemResponse[])
      );
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const assembly = {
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
          {
            componentId: 'comp4',
            quantity: 4,
            frequency: 1,
          },
        ],
      } as LengthCountAssemblyDetail;

      const emits = [];
      subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));

      expect(emits[0]).toEqual({
        assemblyId: 'assembly_1',
        assemblyType: 'C',
        components: [
          {
            componentId: 'comp1',
            componentName: 'No Size',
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 5.1,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 5.1 },
            },
          },
          {
            componentId: 'comp2',
            componentName: 'No Size',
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 10.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 10.0 },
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 12.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0 },
            },
          },
          {
            componentId: 'comp4',
            componentName: 'No Size',
            calculationType: 'Count',
            quantity: 4,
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

              uomQuantity: 100,
            },
            labor: {
              provider: 'accubid',
              value: 12.0,

              uomQuantity: 100,
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0 },
            },
          },
        ],
      });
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
