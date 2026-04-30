import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryDetailResponse } from '../models/assembly-library-detail-response';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListItemsByIdsResponse } from '@hcworkspace/shared/content/list-management/model';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItemSourceType } from '@hcworkspace/shared/content/provider/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';

describe('AssemblyLibrarySearchService', () => {
  let featureFlagApi: FeatureFlagsApi;
  featureFlagApi = MockService(FeatureFlagsApi);
  featureFlagApi.getFlagStatus = () => signal(false);
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchService,
        { provide: LIST_MANAGEMENT_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
        { provide: ASSEMBLY_BASE_URI, useFactory: () => 'https://assemblyService.com' },
        { provide: DiscoverySearchService, useFactory: () => MockService(DiscoverySearchService) },
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: FeatureFlagsApi, useValue: featureFlagApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchService);
    expect(subject).toBeDefined();
  });

  describe('getAssembliesByKeywordSearch', () => {
    it('should make a request to the API endpoint and convert the results to a search response', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];

      const serverResponse = <any>{
        items: [
          {
            id: '1234',
            description: 'assembly 1',
            listId: 'listid',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            id: '5678',
            description: 'assembly 2',
            listId: 'listid',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ],
        totalItems: 53,
      };

      const expectedResult = {
        totalItems: 53,
        items: [
          {
            assemblyId: '1234',
            name: 'assembly 1',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            assemblyId: '5678',
            name: 'assembly 2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembliesByKeywordSearch(pageNumber, size, searchString).subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `https://assemblyService.com/Assemblies/search`;
      const expectedUrlWithParams = `${expectedUrl}?description=${encodeSearch}&pageNumber=${pageNumber}&pageSize=${size}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });

    it('should set the response to an empty array if the server response is null', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];

      const serverResponse = null;
      const expectedResult = {
        totalItems: 0,
        items: [],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembliesByKeywordSearch(pageNumber, size, searchString).subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `https://assemblyService.com/Assemblies/search`;
      const expectedUrlWithParams = `${expectedUrl}?description=${encodeSearch}&pageNumber=${pageNumber}&pageSize=${size}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
  });

  describe('getRootFolders', () => {
    it('should get root folders based on the path', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const categoryRegion = 'NA';
      const assemblies = 'Estimating%3AAssemblies';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id',
          description: 'description',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders([categoryId, categoryRegion]).subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&Categories=${categoryRegion}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual(rootFolders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });

    it('should get root folders based on the path with orderBy', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const assemblies = 'Estimating%3AAssemblies';
      const orderBy = 'orderKey';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id',
          description: 'description',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders([categoryId], orderBy).subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&OrderBy=${orderBy}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual(rootFolders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });

    it('should get root folders based on the path with entityId', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const assemblies = 'Estimating%3AAssemblies';
      const entityId = 'entityId';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id',
          description: 'description',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders([categoryId], null, entityId).subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&EntityId=${entityId}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(rootFolders);

      expect(emits[0]).toEqual(rootFolders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });

    it('should get root folders and order them by description when orderBy is not provided', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const assemblies = 'Estimating%3AAssemblies';
      const rootFolders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id',
          description: 'description',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parentId',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getRootFolders([categoryId]).subscribe((response) => emits.push(response));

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
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const categoryRegion = 'NA';
      const assemblies = 'Estimating%3AAssemblies';
      const parentId = 'parent-id';
      const folders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          description: 'description-1',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject
        .getFoldersByParentId(parentId, [categoryId, categoryRegion])
        .subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&Categories=${categoryRegion}&ParentId=${parentId}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(folders);

      expect(emits[0]).toEqual(folders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrlWithParams);
    });

    it('should get folders by the parent id with orderBy', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const assemblies = 'Estimating%3AAssemblies';
      const parentId = 'parent-id';
      const orderBy = 'orderKey';
      const folders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          description: 'description-1',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getFoldersByParentId(parentId, [categoryId], orderBy).subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&ParentId=${parentId}&OrderBy=${orderBy}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(folders);

      expect(emits[0]).toEqual(folders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrlWithParams);
    });

    it('should get folders by the parent id with entityId', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listManagerBaseURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const categoryId = 'Estimating:Assemblies';
      const assemblies = 'Estimating%3AAssemblies';
      const parentId = 'parent-id';
      const entityId = 'entityId';
      const folders: AssemblyLibraryFolderResponse[] = [
        {
          id: 'id-1',
          description: 'description-1',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
        {
          id: 'id-2',
          description: 'description-2',
          isSeeded: true,
          parentId: 'parent-id',
          hasChildren: true,
        },
      ];

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject
        .getFoldersByParentId(parentId, [categoryId], null, entityId)
        .subscribe((response) => emits.push(response));

      const expectedUrl = `${listManagerBaseURI}/contentlist/lists?`;
      const expectedUrlWithParams = `${expectedUrl}Categories=${assemblies}&ParentId=${parentId}&EntityId=${entityId}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(folders);

      expect(emits[0]).toEqual(folders);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrlWithParams);
    });
  });

  describe('getAssemblies', () => {
    it('should get first page assemblies by list id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);

      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 1;
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-1',
            description: 'description-1',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            id: 'id-2',
            description: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(listId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/assemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-1',
            name: 'description-1',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            assemblyId: 'id-2',
            name: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should get second page assemblies by folder id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 2;
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-2',
            description: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(listId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/assemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-2',
            name: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should return emptyResponse if no assembly is returned', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 100;
      const pageNumber = 1;
      const emptyResponse = {
        totalItems: 0,
        items: [],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(listId, pageNumber).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/assemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(emptyResponse);

      expect(emits[0]).toEqual({
        totalItems: 0,
        items: [] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should get assemblies by list id with orderBy', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 1;
      const orderBy = 'orderKey';
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-1',
            description: 'description-1',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            id: 'id-2',
            description: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblies(listId, pageNumber, pageSize, orderBy).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/assemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}&OrderBy=${orderBy}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-1',
            name: 'description-1',
            assemblyType: 'C',
            assemblyCategory: AssemblyCategory.Specialized,
          },
          {
            assemblyId: 'id-2',
            name: 'description-2',
            assemblyType: 'LnC',
            assemblyCategory: AssemblyCategory.Assembly,
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getAssemblyDetails', () => {
    it(`should call getAssemblyItems and return an assembly, then use the list of components to call the topaz service to get the component details
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      jest.spyOn(searchService, 'getMultipleItemsDetails').mockReturnValue(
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
      jest.spyOn(subject, 'getAssemblyItems').mockReturnValue(
        of({
          items: [
            {
              sourceId: 'comp1',
              quantity: 1,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp2',
              quantity: 2,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp3',
              quantity: 3,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp4',
              quantity: 4,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
          ],
        } as any)
      );
      jest.spyOn(subject, 'getAssemblyDetail').mockReturnValue(
        of({
          id: '12345',
          description: 'assembly 1',
          listId: 'listid',
          created: new Date(),
          modified: new Date(),
          key: 'key'
        } as AssemblyLibraryDetailResponse)
      );

      const emits = [];
      subject.getAssemblyDetails('12345').subscribe((results) => emits.push(results));

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        name: 'assembly 1',
        totalItems: 0,
        totalPages: 0,
        designationKey: 'key',
        items: [
          {
            componentId: 'comp1',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 5.1,
                [LaborUnits.Labor2]: 5.1 * 1.25,
                [LaborUnits.Labor3]: 5.1 * 1.5,
              },
            },
          },
          {
            componentId: 'comp2',
            componentName: 'No Size',
            catalog: 'TopazComponent',
            measureType: 'Length',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 10.0,
                [LaborUnits.Labor2]: 10.0 * 1.25,
                [LaborUnits.Labor3]: 10.0 * 1.5,
              },
            },
          },
          {
            componentId: 'comp3',
            componentName: '3/8-16 x 2-1/4"',
            calculationType: 'Count',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 12.0,
                [LaborUnits.Labor2]: 12.0 * 1.25,
                [LaborUnits.Labor3]: 12.0 * 1.5,
              },
            },
          },
          {
            componentId: 'comp4',
            componentName: 'No Size',
            calculationType: 'Count',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 12.0,
                [LaborUnits.Labor2]: 12.0 * 1.25,
                [LaborUnits.Labor3]: 12.0 * 1.5,
              },
            },
          },
        ],
      });
    });

    it('should return emptyResponse if no assembly items are returned', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const assemblyId = 'assembly-id';
      const pageSize = 100;
      const pageNumber = 1;
      const emptyResponse = {
        totalItems: 0,
        items: [],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblyDetails(assemblyId).subscribe((results) => emits.push(results));

      const assemblyDetailUrl = `https://assemblyService.com/assemblies/${assemblyId}`;
      const assemblyDetailRequest = httpTestingController.expectOne(assemblyDetailUrl);
      assemblyDetailRequest.flush({
        id: '12345',
        description: 'assembly 1',
        listId: 'listid',
        created: new Date(),
        modified: new Date(),
      } as AssemblyLibraryDetailResponse);

      const expectedUrl = `https://assemblyService.com/items?AssemblyId=${assemblyId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(emptyResponse);

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        name: 'assembly 1',
        assemblyCategory: undefined,
        assemblyType: undefined,
        items: [],
        totalItems: 0,
        totalPages: 0,
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should return emptyResponse if assembly items are returned as null', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const assemblyId = 'assembly-id';
      const pageSize = 100;
      const pageNumber = 1;

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblyDetails(assemblyId).subscribe((results) => emits.push(results));

      const assemblyDetailUrl = `https://assemblyService.com/assemblies/${assemblyId}`;
      const assemblyDetailRequest = httpTestingController.expectOne(assemblyDetailUrl);
      assemblyDetailRequest.flush({
        id: '12345',
        description: 'assembly 1',
        listId: 'listid',
        created: new Date(),
        modified: new Date(),
      } as AssemblyLibraryDetailResponse);

      const expectedUrl = `https://assemblyService.com/items?AssemblyId=${assemblyId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(null);

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        assemblyCategory: undefined,
        assemblyType: undefined,
        name: 'assembly 1',
        items: [],
        totalItems: 0,
        totalPages: 0,
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('loadAssemblyComponentDetails', () => {
    it(`should call loadAssemblyComponentDetails and fix up the assembly components by calling the topaz service or content list manager service to get the component details
    and map this to the expected output`, () => {
      const topazSearchService = TestBed.inject(DiscoverySearchService);
      featureFlagApi.getFlagStatus = () => signal(false);
      jest.spyOn(topazSearchService, 'getMultipleItemsDetails').mockReturnValue(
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
        ] as DiscoveryItemResponse[])
      );

      const contentSearchService = TestBed.inject(ContentListManagementService);
      const coontentListItemsByIds: ContentListItemsByIdsResponse = {
        itemCount: 1,
        missingCount: 0,
        requestedCount: 1,
        items: [
          {
            id: '1',
            description: 'Stud (Wedge) Anchor - Plated Steel',
            itemProps: {
              size: '3/8-16 x 2-1/4"',
              priceQuantity: 0,
              laborQuantity: 0,
              measureType: 'Count',
              unitPrice: 1,
              laborHours: 1,
              labor2Hours: 2,
              labor3Hours: 3,
              necaNormal: 4,
              necaDifficult: 5,
              necaVeryDifficult: 6,
            },
            listId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            sourceIdentifier: '1',
          },
        ],
      } as ContentListItemsByIdsResponse;
      jest.spyOn(contentSearchService, 'getItemsByIds').mockReturnValue(of(coontentListItemsByIds));
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const assembly = {
        items: [
          {
            sourceId: 'comp1',
            source: AssemblyItemSourceType.Topaz,
            quantity: 1,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
            isQuotedItem: false,
          } as any,
          {
            sourceId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            quantity: 4,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
            isQuotedItem: true,
          } as any,
        ],
      } as LengthCountAssemblyDetail;

      const emits = [];
      subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));
      expect(emits[0]).toEqual({
        items: [
          {
            componentId: 'comp1',
            componentName: 'No Size',
            calculationType: 'Count',
            quantity: 1,
            frequency: 1,
            catalogNumber: 'SCH16B',
            catalog: Catalog.TopazComponent,
            productName: '1-Piece Strut Clamp - Zinc Plated',
            componentGroup: 'Hangers',
            productClass: 'Clamps',
            productType: 'Clamps',
            productLine: 'Zinc Plated Steel Strut Clamps',
            material: 'Steel',
            manufacturerName: 'ERICO',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 5.1,
                [LaborUnits.Labor2]: 5.1 * 1.25,
                [LaborUnits.Labor3]: 5.1 * 1.5,
              },
            },
            isQuotedItem: false,
          },
          {
            componentId: '1',
            componentName: '3/8-16 x 2-1/4"',
            calculationType: 'Count',
            quantity: 4,
            frequency: 1,
            catalogNumber: undefined,
            manufacturerName: undefined,
            measureType: 'Count',
            material: undefined,
            productClass: undefined,
            catalog: Catalog.ItemLibrary,
            productName: 'Stud (Wedge) Anchor - Plated Steel',
            sourceId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            pricing: { list: 1, uomQuantity: 0 },
            labor: {
              value: 1,
              uomQuantity: 0,
              laborValues: {
                laborHours: 1,
                labor2Hours: 2,
                labor3Hours: 3,
                necaNormal: 4,
                necaDifficult: 5,
                necaVeryDifficult: 6,
              },
            },
            isQuotedItem: true,
          },
        ],
      });
    });

    describe('UPC and TSI mapping', () => {
      it('should map upc and tsi fields from ContentListItem to LengthCountAssemblyComponent', () => {
        const contentSearchService = TestBed.inject(ContentListManagementService);
        const coontentListItemsByIds: ContentListItemsByIdsResponse = {
          itemCount: 1,
          missingCount: 0,
          requestedCount: 1,
          items: [
            {
              id: '1',
              description: 'Test Component',
              itemProps: {
                size: '1/2"',
                priceQuantity: 0,
                laborQuantity: 0,
                measureType: 'Count',
                unitPrice: 1,
                laborHours: 1,
                labor2Hours: 2,
                labor3Hours: 3,
                necaNormal: 4,
                necaDifficult: 5,
                necaVeryDifficult: 6,
                upc: '123456789012',
                tsi: 'TSI-12345',
              },
              listId: '1',
              source: AssemblyItemSourceType.ContentListManager,
              sourceIdentifier: '1',
            },
          ],
        } as ContentListItemsByIdsResponse;

        jest.spyOn(contentSearchService, 'getItemsByIds').mockReturnValue(of(coontentListItemsByIds));

        const subject = TestBed.inject(AssemblyLibrarySearchService);
        const assembly = {
          items: [
            {
              sourceId: '1',
              source: AssemblyItemSourceType.ContentListManager,
              quantity: 1,
              frequency: 1,
              calculationBase: CalculationBaseType.Count,
              isQuotedItem: false,
            } as any,
          ],
        } as LengthCountAssemblyDetail;

        const emits = [];
        subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));

        expect(emits[0].items[0].upc).toEqual('123456789012');
        expect(emits[0].items[0].tsi).toEqual('TSI-12345');
      });
    });

    it(`should call loadAssemblyComponentDetails and fix up the assembly components by calling the topaz service or content list manager service to get the component details
    and map this to the expected output and no contentList items`, () => {
      const topazSearchService = TestBed.inject(DiscoverySearchService);
      jest.spyOn(topazSearchService, 'getMultipleItemsDetails').mockReturnValue(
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
        ] as DiscoveryItemResponse[])
      );

      const contentSearchService = TestBed.inject(ContentListManagementService);

      jest.spyOn(contentSearchService, 'getItemsByIds').mockReturnValue(of(undefined));
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const assembly = {
        items: [
          {
            sourceId: 'comp1',
            source: AssemblyItemSourceType.Topaz,
            quantity: 1,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
          } as any,
        ],
      } as LengthCountAssemblyDetail;

      const emits = [];
      subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));
      expect(emits[0]).toEqual({
        items: [
          {
            componentId: 'comp1',
            componentName: 'No Size',
            calculationType: 'Count',
            quantity: 1,
            frequency: 1,
            catalogNumber: 'SCH16B',
            catalog: Catalog.TopazComponent,
            productName: '1-Piece Strut Clamp - Zinc Plated',
            componentGroup: 'Hangers',
            productClass: 'Clamps',
            productType: 'Clamps',
            productLine: 'Zinc Plated Steel Strut Clamps',
            material: 'Steel',
            manufacturerName: 'ERICO',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 5.1,
                [LaborUnits.Labor2]: 5.1 * 1.25,
                [LaborUnits.Labor3]: 5.1 * 1.5,
              },
            },
          },
        ],
      });
    });

    it(`should call loadAssemblyComponentDetails and fix up the assembly components by calling the topaz service or content list manager service to get the component details
    and map this to the expected output and no topaz items`, () => {
      featureFlagApi.getFlagStatus = () => signal(true);
      const topazSearchService = TestBed.inject(DiscoverySearchService);
      jest.spyOn(topazSearchService, 'getMultipleItemsDetails').mockReturnValue(of(undefined));

      const contentSearchService = TestBed.inject(ContentListManagementService);
      const coontentListItemsByIds: ContentListItemsByIdsResponse = {
        itemCount: 1,
        missingCount: 0,
        requestedCount: 1,
        items: [
          {
            id: '1',
            description: 'Stud (Wedge) Anchor - Plated Steel',
            itemProps: {
              size: '3/8-16 x 2-1/4"',
              priceQuantity: 0,
              laborQuantity: 0,
              measureType: 'Count',
              unitPrice: 1,
              laborHours: 1,
              labor2Hours: 2,
              labor3Hours: 3,
              necaNormal: 4,
              necaDifficult: 5,
              necaVeryDifficult: 6,
              itemType: 'Pipe',
              catalogNumber: '123',
              manufacturer: 'testM',
            },
            listId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            sourceIdentifier: '1',
          },
        ],
      } as ContentListItemsByIdsResponse;
      jest.spyOn(contentSearchService, 'getItemsByIds').mockReturnValue(of(coontentListItemsByIds));
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const assembly = {
        items: [
          {
            sourceId: 'comp1',
            source: AssemblyItemSourceType.Topaz,
            quantity: 1,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
          } as any,
          {
            sourceId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            quantity: 4,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
          } as any,
        ],
      } as LengthCountAssemblyDetail;

      const emits = [];
      subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));
      expect(emits[0]).toEqual({
        items: [
          {
            componentId: '1',
            componentName: '3/8-16 x 2-1/4"',
            calculationType: 'Count',
            quantity: 4,
            frequency: 1,
            catalogNumber: '123',
            productName: 'Stud (Wedge) Anchor - Plated Steel',
            productClass: 'Pipe',
            sourceId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            catalog: Catalog.ItemLibrary,
            manufacturerName: 'testM',
            measureType: 'Count',
            material: undefined,
            pricing: { list: 1, uomQuantity: 0 },
            labor: {
              value: 1,
              uomQuantity: 0,
              laborValues: {
                laborHours: 1,
                labor2Hours: 2,
                labor3Hours: 3,
                necaNormal: 4,
                necaDifficult: 5,
                necaVeryDifficult: 6,
              },
            },
          },
        ],
      });
    });

    it(`should call loadAssemblyComponentDetails and fix up the assembly components by calling the topaz service or content list manager service to get the component details
    and map this to the expected output and requestedcount is equal with missing count `, () => {
      featureFlagApi.getFlagStatus = () => signal(true);
      const topazSearchService = TestBed.inject(DiscoverySearchService);
      jest.spyOn(topazSearchService, 'getMultipleItemsDetails').mockReturnValue(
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
        ] as DiscoveryItemResponse[])
      );

      const contentSearchService = TestBed.inject(ContentListManagementService);

      const coontentListItemsByIds: ContentListItemsByIdsResponse = {
        itemCount: 1,
        missingCount: 1,
        requestedCount: 1,
        items: [],
      } as ContentListItemsByIdsResponse;
      jest.spyOn(contentSearchService, 'getItemsByIds').mockReturnValue(of(coontentListItemsByIds));
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      const assembly = {
        items: [
          {
            sourceId: 'comp1',
            source: AssemblyItemSourceType.Topaz,
            quantity: 1,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
          } as any,
          {
            sourceId: '1',
            source: AssemblyItemSourceType.ContentListManager,
            quantity: 4,
            frequency: 1,
            calculationBase: CalculationBaseType.Count,
          } as any,
        ],
      } as LengthCountAssemblyDetail;

      const emits = [];
      subject.loadAssemblyComponentDetails(assembly).subscribe((results) => emits.push(results));
      expect(emits[0]).toEqual({
        items: [
          {
            componentId: 'comp1',
            componentName: 'No Size',
            calculationType: 'Count',
            quantity: 1,
            frequency: 1,
            catalogNumber: 'SCH16B',
            catalog: Catalog.TopazComponent,
            productName: '1-Piece Strut Clamp - Zinc Plated',
            componentGroup: 'Hangers',
            productClass: 'Clamps',
            productType: 'Clamps',
            productLine: 'Zinc Plated Steel Strut Clamps',
            material: 'Steel',
            manufacturerName: 'ERICO',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 5.1,
                [LaborUnits.Labor2]: 5.1 * 1.25,
                [LaborUnits.Labor3]: 5.1 * 1.5,
              },
            },
          },
        ],
      });
    });
  });

  describe('getAssemblyItems', () => {
    it('should return an assembly with component outlines', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const assemblyId = 'Test_id';
      const pageNumber = 1;
      const pageSize = 100;

      const serverResponse = <any>{
        itemCount: 2,
        totalPages: 1,
        totalItems: 2,
        items: [
          {
            sourceId: '503a3d7a-ca50-4218-b2fb-6962ff7154ec',
            quantity: 1,
            frequency: 1,
          },
          {
            sourceId: 'c562041d-7894-4996-bba7-8d31b3f23459',
            quantity: 0.2,
            frequency: 1,
          },
          {
            sourceId: 'ec3b6a65-903c-4461-9c46-a9989d802429',
            quantity: 1,
            frequency: 1,
          },
        ],
        pageNumber: 1,
        pageSize: 25,
      };

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblyItems(assemblyId, pageNumber, pageSize).subscribe((result) => results.push(result));

      const expectedUrl = `https://assemblyService.com/items?AssemblyId=${assemblyId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(serverResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getAssemblySeededDetails', () => {
    it(`should call getAssemblyItemsSeeded and return an assembly, then use the list of components to call the topaz service to get the component details
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      jest.spyOn(searchService, 'getMultipleItemsDetails').mockReturnValue(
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
      jest.spyOn(subject, 'getAssemblyItemsSeeded').mockReturnValue(
        of({
          items: [
            {
              sourceId: 'comp1',
              quantity: 1,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp2',
              quantity: 2,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp3',
              quantity: 3,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
            {
              sourceId: 'comp4',
              quantity: 4,
              frequency: 1,
              source: AssemblyItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Count,
            },
          ],
        } as any)
      );
      jest.spyOn(subject, 'getAssemblySeededDetail').mockReturnValue(
        of({
          id: '12345',
          description: 'assembly 1',
          listId: 'listid',
          created: new Date(),
          modified: new Date(),
        } as AssemblyLibraryDetailResponse)
      );

      const emits = [];
      subject.getAssemblySeededDetails('12345').subscribe((results) => emits.push(results));

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        name: 'assembly 1',
        totalItems: 0,
        totalPages: 0,
        items: [
          {
            componentId: 'comp1',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 5.1,
                [LaborUnits.Labor2]: 5.1 * 1.25,
                [LaborUnits.Labor3]: 5.1 * 1.5,
              },
            },
          },
          {
            componentId: 'comp2',
            componentName: 'No Size',
            catalog: 'TopazComponent',
            measureType: 'Length',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 10.0,
                [LaborUnits.Labor2]: 10.0 * 1.25,
                [LaborUnits.Labor3]: 10.0 * 1.5,
              },
            },
          },
          {
            componentId: 'comp3',
            componentName: '3/8-16 x 2-1/4"',
            calculationType: 'Count',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 12.0,
                [LaborUnits.Labor2]: 12.0 * 1.25,
                [LaborUnits.Labor3]: 12.0 * 1.5,
              },
            },
          },
          {
            componentId: 'comp4',
            componentName: 'No Size',
            calculationType: 'Count',
            catalog: 'TopazComponent',
            measureType: 'Count',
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
              laborValues: {
                [LaborUnits.TrimbleLabor]: 12.0,
                [LaborUnits.Labor2]: 12.0 * 1.25,
                [LaborUnits.Labor3]: 12.0 * 1.5,
              },
            },
          },
        ],
      });
    });

    it('should return emptyResponse if no assembly items are returned', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const assemblyId = 'assembly-id';
      const pageSize = 100;
      const pageNumber = 1;
      const emptyResponse = {
        totalItems: 0,
        items: [],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblySeededDetails(assemblyId).subscribe((results) => emits.push(results));

      const assemblySeededDetailUrl = `https://assemblyService.com/seededassemblies/${assemblyId}`;
      const assemblyDetailRequest = httpTestingController.expectOne(assemblySeededDetailUrl);
      assemblyDetailRequest.flush({
        id: '12345',
        description: 'assembly 1',
        listId: 'listid',
        created: new Date(),
        modified: new Date(),
      } as AssemblyLibraryDetailResponse);

      const expectedUrl = `https://assemblyService.com/seededassemblies/items?AssemblyId=${assemblyId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(emptyResponse);

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        name: 'assembly 1',
        assemblyCategory: undefined,
        assemblyType: undefined,
        items: [],
        totalItems: 0,
        totalPages: 0,
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should return emptyResponse if assembly items are returned as null', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const assemblyId = 'assembly-id';
      const pageSize = 100;
      const pageNumber = 1;

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssemblySeededDetails(assemblyId).subscribe((results) => emits.push(results));

      const assemblySeededDetailUrl = `https://assemblyService.com/seededassemblies/${assemblyId}`;
      const assemblyDetailRequest = httpTestingController.expectOne(assemblySeededDetailUrl);
      assemblyDetailRequest.flush({
        id: '12345',
        description: 'assembly 1',
        listId: 'listid',
        created: new Date(),
        modified: new Date(),
      } as AssemblyLibraryDetailResponse);

      const expectedUrl = `https://assemblyService.com/seededassemblies/items?AssemblyId=${assemblyId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(null);

      expect(emits[0]).toEqual({
        assemblyId: '12345',
        assemblyCategory: undefined,
        assemblyType: undefined,
        name: 'assembly 1',
        items: [],
        totalItems: 0,
        totalPages: 0,
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getSeededAssembliesByKeywordSearch', () => {
    it('should make a request to the API endpoint and convert the results to a search response', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];

      const serverResponse = <any>{
        items: [
          {
            id: '1234',
            description: 'seeded assembly 1',
            listId: 'listid',
            assemblyType: 'C',
            key: 'seeded-key-1234',
          },
          {
            id: '5678',
            description: 'seeded assembly 2',
            listId: 'listid',
            assemblyType: 'LnC',
            key: 'seeded-key-5678',
          },
        ],
        totalItems: 53,
      };

      const expectedResult = {
        totalItems: 53,
        items: [
          {
            assemblyId: '1234',
            name: 'seeded assembly 1',
            assemblyType: 'C',
            key: 'seeded-key-1234',
          },
          {
            assemblyId: '5678',
            name: 'seeded assembly 2',
            assemblyType: 'LnC',
            key: 'seeded-key-5678',
          },
        ],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject
        .getSeededAssembliesByKeywordSearch(pageNumber, size, searchString)
        .subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `https://assemblyService.com/seededassemblies/search`;
      const expectedUrlWithParams = `${expectedUrl}?description=${encodeSearch}&pageNumber=${pageNumber}&pageSize=${size}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });

    it('should set the response to an empty array if the server response is null', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const searchString = 'test string';
      const pageNumber = 1;
      const size = 100;
      const results = [];

      const serverResponse = null;
      const expectedResult = {
        totalItems: 0,
        items: [],
      } as AssemblyLibrarySearchResponse;

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject
        .getSeededAssembliesByKeywordSearch(pageNumber, size, searchString)
        .subscribe((result) => results.push(result));

      const encodeSearch = encodeURIComponent(searchString);
      const expectedUrl = `https://assemblyService.com/seededassemblies/search`;
      const expectedUrlWithParams = `${expectedUrl}?description=${encodeSearch}&pageNumber=${pageNumber}&pageSize=${size}`;
      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
    });
  });

  describe('getSeededAssemblies', () => {
    it('should get first page seeded assemblies by list id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);

      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 1;
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-1',
            description: 'seeded description-1',
            assemblyType: 'C',
            key: 'seeded-key-id-1',
          },
          {
            id: 'id-2',
            description: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getSeededAssemblies(listId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/seededassemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-1',
            name: 'seeded description-1',
            assemblyType: 'C',
            key: 'seeded-key-id-1',
          },
          {
            assemblyId: 'id-2',
            name: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should get second page seeded assemblies by folder id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 2;
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-2',
            description: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getSeededAssemblies(listId, pageNumber, pageSize).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/seededassemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-2',
            name: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should return emptyResponse if no seeded assembly is returned', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 100;
      const pageNumber = 1;
      const emptyResponse = {
        totalItems: 0,
        items: [],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getSeededAssemblies(listId, pageNumber).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/seededassemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(emptyResponse);

      expect(emits[0]).toEqual({
        totalItems: 0,
        items: [] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });

    it('should get seeded assemblies by list id with orderBy', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const listId = 'list-id-1';
      const pageSize = 1;
      const pageNumber = 1;
      const orderBy = 'orderKey';
      const assembliesResponse = {
        totalItems: 2,
        items: [
          {
            id: 'id-1',
            description: 'seeded description-1',
            assemblyType: 'C',
            key: 'seeded-key-id-1',
          },
          {
            id: 'id-2',
            description: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ],
      };

      const emits = [];
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getSeededAssemblies(listId, pageNumber, pageSize, orderBy).subscribe((response) => emits.push(response));

      const expectedUrl = `https://assemblyService.com/seededassemblies?ListId=${listId}&PageNumber=${pageNumber}&PageSize=${pageSize}&OrderBy=${orderBy}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(assembliesResponse);

      expect(emits[0]).toEqual({
        totalItems: 2,
        items: [
          {
            assemblyId: 'id-1',
            name: 'seeded description-1',
            assemblyType: 'C',
            key: 'seeded-key-id-1',
          },
          {
            assemblyId: 'id-2',
            name: 'seeded description-2',
            assemblyType: 'LnC',
            key: 'seeded-key-id-2',
          },
        ] as LengthCountAssemblyDetail[],
      });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });
});
