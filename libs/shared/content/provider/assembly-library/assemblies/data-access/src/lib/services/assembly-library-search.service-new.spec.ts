import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies-new/tokens';

describe('AssemblyLibrarySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchServiceNew,
        { provide: LIST_MANAGER_BASE_URI, useFactory: () => 'http://contentlistmanager.service'},
        { provide: AssemblyLibraryDataAccessConfig, useValue: {} },
        { provide: DiscoverySearchService, useFactory: () => MockService(DiscoverySearchService) },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
    expect(subject).toBeDefined();
  });

  describe('getRootFolders', () => {
    it('should get root folders based on the path', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGER_BASE_URI);
      const assemblies = 'Assemblies';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id',
          description: 'description',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
      subject.getRootFolders().subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual(rootFolders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
  });

  describe('getFoldersByParentId', () => {
    it('should get folders by the parent id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGER_BASE_URI);
      const assemblies = 'Assemblies';
      const parentId = 'parent-id';
      const folders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          description: 'description-1',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
      subject.getFoldersByParentId(parentId).subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&ParentId=${parentId}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(folders);

      expect(emits[0]).toEqual(folders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrlWithParams);
    });
  });

  describe('getAssemblies', () => {
    it('should get first page assemblies by folder id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assemblyServiceURI = 'https://assembly.com';////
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
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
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
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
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
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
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
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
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

      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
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
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
      // const result = subject.pruneAssemblyFolderPath(testPath);

      // expect(result).toEqual(testPath);
    });

    it('should trim "assemblies/" and anything preceding if found', () => {
      const testPath = 'testpathstart/assemblies/expected-result';
      const subject = TestBed.inject(AssemblyLibrarySearchServiceNew);
      // const result = subject.pruneAssemblyFolderPath(testPath);

      // expect(result).toEqual('expected-result');
    });

    it('should trim everything after and including the final backslash', () => {
      const testPath = 'testpathstart/expected-result/guid-guid-guid-guid';
      // const subject = TestBed.inject(AssemblyLibrarySearchService);
      // const result = subject.pruneAssemblyFolderPath(testPath);

      // expect(result).toEqual('testpathstart/expected-result');
    });

    it('should trim everything after and including the final backslash, in addition to removing "assemblies/" and before, if string has backslash after "assemblies/"', () => {
      const testPath = 'testpathstart/assemblies/expected-result/guid-guid-guid-guid';
      // const subject = TestBed.inject(AssemblyLibrarySearchService);
      // const result = subject.pruneAssemblyFolderPath(testPath);

      // expect(result).toEqual('expected-result');
    });
  });
});
