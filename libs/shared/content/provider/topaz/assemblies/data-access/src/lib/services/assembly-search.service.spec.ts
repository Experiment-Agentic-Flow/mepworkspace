import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblySearchService } from '../services/assembly-search.service';
import { ClassificationsResponse, LengthCountAssemblyDetail, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { of } from 'rxjs';
import { TOPAZ_ASSEMBLIES_URI, TOPAZ_DISCOVERY_URI } from '@hcworkspace/shared/content/provider/topaz/tokens';
import {
  AssemblySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/model';

describe('AssemblySearchService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchService,
        { provide: TOPAZ_ASSEMBLIES_URI, useFactory: () => 'http://topaz.assemblies.uri' },
        DiscoverySearchService,
        { provide: TOPAZ_DISCOVERY_URI, useFactory: () => 'http://topaz.discovery.uri' },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchService);
    expect(subject).toBeDefined();
  });

  describe('Search Length Count Assemblies', () => {
    it('should make a request to the assemblies endpoint with the correct parameters', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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

      const expectedUrl = `${topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('POST');
      expect(requestWrapper.request.body).toEqual(searchOptions);
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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

      const expectedUrl = `${topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=50&api-version=3`;
      httpTestingController.expectOne(expectedUrl);
    });

    it('should map the response correctly to SearchResponse', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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
      const mockResponse = {
        sort: ['name'],
        itemCount: 10,
        totalItems: 30,
        totalPages: 2,
        items: [{ id: 1, name: 'Assembly 1' }, { id: 2, name: 'Assembly 2' }],
      };

      let actualResponse: SearchResponse<LengthCountAssemblyDetail> | undefined;

      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchOptions).subscribe((response) => {
        actualResponse = response;
      });

      const expectedUrl = `${topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      requestWrapper.flush(mockResponse);

      expect(actualResponse).toBeDefined();
      expect(actualResponse!.pageNumber).toEqual(pageNumber);
      expect(actualResponse!.pageSize).toEqual(pageSize);
      expect(actualResponse!.sort).toEqual(mockResponse.sort);
      expect(actualResponse!.itemCount).toEqual(mockResponse.itemCount);
      expect(actualResponse!.totalPages).toEqual(mockResponse.totalPages);
      expect(actualResponse!.totalItems).toEqual(mockResponse.totalItems);
      expect(actualResponse!.items).toEqual(mockResponse.items);
    });

    it('should map the response correctly to SearchResponse, when null', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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

      let actualResponse: SearchResponse<LengthCountAssemblyDetail> | undefined;

      subject.searchLengthCountAssemblies(pageNumber, pageSize, searchOptions).subscribe((response) => {
        actualResponse = response;
      });

      const expectedUrl = `${topazAssembliesURI}/assemblies?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      requestWrapper.flush(null);

      expect(actualResponse).toBeDefined();
      expect(actualResponse!.pageNumber).toEqual(pageNumber);
      expect(actualResponse!.pageSize).toEqual(pageSize);
      expect(actualResponse!.sort).toEqual([]);
      expect(actualResponse!.itemCount).toEqual(0);
      expect(actualResponse!.totalPages).toEqual(0);
      expect(actualResponse!.totalItems).toEqual(0);
      expect(actualResponse!.items).toEqual([]);
    });

  });

  describe('Search Length Count Assembly', () => {
    it('should make a request to the API endpoint with the correct paramaters', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
      const assemblyId = 'assembly-id';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(AssemblySearchService);
      subject.searchLengthCountAssembly(assemblyId).subscribe();

      const expectedUrl = `${topazAssembliesURI}/assemblies/${assemblyId}?api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('GET');
    });
  });

  describe('getAssemblyDetails', () => {
    it(`should call getAssembly and return an assembly, then use the list of components to call the topaz service to get the component details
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
      const subject = TestBed.inject(AssemblySearchService);
      jest.spyOn(subject, 'searchLengthCountAssembly').mockReturnValue(
        of({
          assemblyId: 'assembly_1',
          assemblyType: 'C',
          components: [
            {
              componentId: 'comp1',
              calculationType: 'Count',
              quantity: 1,
              frequency: 1,
            },
            {
              componentId: 'comp2',
              calculationType: 'Count',
              quantity: 2,
              frequency: 1,
            },
            {
              componentId: 'comp3',
              calculationType: 'Count',
              quantity: 3,
              frequency: 1,
            },
            {
              componentId: 'comp4',
              calculationType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 5.1, [LaborUnits.Labor2]: 5.1 * 1.25, [LaborUnits.Labor3]: 5.1 * 1.5 },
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
            measureType: 'Length',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 10.0, [LaborUnits.Labor2]: 10.0 * 1.25, [LaborUnits.Labor3]: 10.0 * 1.5 },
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
            measureType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0, [LaborUnits.Labor2]: 12.0 * 1.25, [LaborUnits.Labor3]: 12.0 * 1.5 },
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
            measureType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0, [LaborUnits.Labor2]: 12.0 * 1.25, [LaborUnits.Labor3]: 12.0 * 1.5 },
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
      const subject = TestBed.inject(AssemblySearchService);
      const assembly = {
        assemblyId: 'assembly_1',
        assemblyType: 'C',
        components: [
          {
            componentId: 'comp1',
            calculationType: 'Count',
            quantity: 1,
            frequency: 1,
          },
          {
            componentId: 'comp2',
            calculationType: 'Count',
            quantity: 2,
            frequency: 1,
          },
          {
            componentId: 'comp3',
            calculationType: 'Count',
            quantity: 3,
            frequency: 1,
          },
          {
            componentId: 'comp4',
            calculationType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 5.1, [LaborUnits.Labor2]: 5.1 * 1.25, [LaborUnits.Labor3]: 5.1 * 1.5 },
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
            measureType: 'Length',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 10.0, [LaborUnits.Labor2]: 10.0 * 1.25, [LaborUnits.Labor3]: 10.0 * 1.5 },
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
            measureType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0, [LaborUnits.Labor2]: 12.0 * 1.25, [LaborUnits.Labor3]: 12.0 * 1.5 },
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
            measureType: 'Count',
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
              laborValues: { [LaborUnits.TrimbleLabor]: 12.0, [LaborUnits.Labor2]: 12.0 * 1.25, [LaborUnits.Labor3]: 12.0 * 1.5 },
            },
          },
        ],
      });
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
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
      const pageNumber = 1;
      const pageSize = 1000;
      const subject = TestBed.inject(AssemblySearchService);
      const emits = [];

      subject.assemblyClassifications('classification', searchOptions).subscribe((items) => emits.push(items));

      const httpTestingController = TestBed.inject(HttpTestingController);
      const expectedURL = `${topazAssembliesURI}/AssemblyClassifications?classifyBy=classification&pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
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
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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

      const expectedUrl = `${topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=${pageSize}&api-version=3`;
      const requestWrapper = httpTestingController.expectOne(expectedUrl);
      expect(requestWrapper.request.method).toEqual('POST');
      expect(requestWrapper.request.body).toEqual({ filters });
    });

    it('should restrict the pagesize to a maximum of 50 as per the API limitation', () => {
      const topazAssembliesURI = TestBed.inject(TOPAZ_ASSEMBLIES_URI);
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

      const expectedUrl = `${topazAssembliesURI}/assemblyViews?pageNumber=${pageNumber}&pageSize=50&api-version=3`;
      httpTestingController.expectOne(expectedUrl);
    });
  });
});
