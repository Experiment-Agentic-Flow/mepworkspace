import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { of } from 'rxjs';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { MockService } from 'ng-mocks';

describe('AssemblyLibrarySearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchService, 
        { provide: AssemblyLibraryDataAccessConfig, useValue: {} },
        { provide: TopazSearchService, useFactory: () => MockService(TopazSearchService) },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchService);
    expect(subject).toBeDefined();
  });

  describe('getAssembliesByKeywordSearch', () => {
    it('should make a request to the API endpoint with the correct paramaters and convert the results to a search response', () => {
      const config = TestBed.inject(AssemblyLibraryDataAccessConfig);
      config.assetServiceURI = 'https://asset.com/assembly';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const searchString = "test string";
      const size = 50;
      const from = 100;
      const results = [];
      
      const serverResponse = <any>{
        files: [
          {
            id: "1234",
            assemblyDescription: "assembly 1",
            assetType: "struct",
            path: "root/folder1"
          },
          {
            id: "5678",
            assemblyDescription: "assembly 2",
            assetType: "wire",
            path: "root/folder3"
          },
        ],
        count: "53"        
      };

      const expectedResult = <any>{
        totalItems: '53',
        items: [{
          assemblyId: "1234",
          name: "assembly 1",
          assemblyType: "struct",
          path: "root/folder1",
          components:[]
        },
        {
          assemblyId: "5678",
          name:  "assembly 2",
          assemblyType: "wire",
          path: "root/folder3",
          components:[]
        }]
      }


      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembliesByKeywordSearch(size,from,searchString).subscribe((result) => results.push(result));

      const expectedUrl = `${config.assetServiceURI}/file/search?searchString=${searchString}&size=${size}&from=${from}`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(expectedResult);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
    
  });

  describe('getAssemblyDetails', () => {
    it(`should call getAssembly and return an assembly, then use the list of components to call the topaz service to get the comonent details 
     and map this to the expected output  `, () => {
      const searchService = TestBed.inject(TopazSearchService);
      spyOn(searchService, "getMulitpleItemsDetails").and.returnValue(of(
        [
          {
            componentId: "comp1",
            componentName: "3/4\"",
            catalogNumber: "SCH16B",
            productName: "1-Piece Strut Clamp - Zinc Plated",
            productLine: "Zinc Plated Steel Strut Clamps",
            productClass: "Clamps",
            productType: "1-Piece Strut Clamp",
            manufacturerName: "ERICO",
            description: "1-Piece Strut Clamp - Zinc Plated",
            material: "Steel",
            measureType: "Count",
            componentGroup: "Hangers",
            accubid: {
                description: "1-Piece Strut Clamp - Zinc Plated",
                attributes: "3/4\"",
                uom: "C",
                uomQuantity: 100,
                accubidLabor: "5.1000",
                accubidAdd25Percent: "6.375000",
                accubidAdd50Percent: "7.65000"
            },
            traser: {
                column3Price: "172.6200",
                listPrice: "172.6200",
                currency: "USD",
                priceEffectiveDate: "2019-12-04T00:00:00Z",
                priceStatus: "",
                uom: "C",
                uomQuantity: 100,
                packageType: "BX",
                packageUom: "EA",
                packageQuantity: "100.0000"
            }
          },
          {
              componentId: "comp2",
              componentName: "1-5/8\" D",
              catalogNumber: "B24-120-GLV",
              productName: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
              productLine: "Pre-Galvanized Steel Strut & Fittings",
              productClass: "Metal Framing Channel",
              productType: "Solid Channel",
              manufacturerName: "B-Line",
              description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
              material: "Steel",
              measureType: "Count",
              componentGroup: "Hardware",
              accubid: {
                  description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
                  attributes: "1-5/8\" D",
                  uom: "C",
                  uomQuantity: 100,
                  accubidLabor: "10.0000",
                  accubidAdd25Percent: "12.500000",
                  accubidAdd50Percent: "15.00000"
              },
              traser: {
                  column3Price: "488.0000",
                  listPrice: "488.0000",
                  currency: "USD",
                  priceEffectiveDate: "2020-10-19T00:00:00Z",
                  priceStatus: "",
                  uom: "C",
                  uomQuantity: 100,
                  packageType: "PK",
                  packageUom: "EA",
                  packageQuantity: "500.0000"
              }
          },
          {
              componentId: "comp3",
              componentName: "3/8-16 x 2-1/4\"",
              catalogNumber: "7410SD1",
              productName: "Stud (Wedge) Anchor - Plated Steel",
              productLine: "Plated Steel Anchors",
              productClass: "Anchors",
              productType: "Wedge Anchor",
              manufacturerName: "Powers Fasteners",
              description: "Stud (Wedge) Anchor - Plated Steel",
              material: "Steel",
              measureType: "Count",
              componentGroup: "Hardware",
              accubid: {
                  description: "Stud (Wedge) Anchor - Plated Steel",
                  attributes: "3/8-16 x 2-1/4\"",
                  uom: "C",
                  uomQuantity: 100,
                  accubidLabor: "12.0000",
                  accubidAdd25Percent: "15.000000",
                  accubidAdd50Percent: "18.00000"
              },
              traser: {
                  column3Price: "53.5754",
                  listPrice: "53.5754",
                  currency: "USD",
                  priceEffectiveDate: "2020-08-01T00:00:00Z",
                  priceStatus: "",
                  uom: "C",
                  uomQuantity: 100,
                  packageType: "PK",
                  packageUom: "EA",
                  packageQuantity: "50.0000"
              }
          }
        ]
      ));
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(subject, "getAssembly").and.returnValue(of({
        assemblyId: "assembly_1",
        assemblyType: "C",
        components: [
          {
            componentId: "comp1",
            quantity: 1,
            frequency: 1,
          },
          {
            componentId: "comp2",
            quantity: 2,
            frequency: 1,
          },
          {
            componentId: "comp3",
            quantity: 3,
            frequency: 1,
          }
        ]
      }));

      const emits = [];
      subject.getAssemblyDetails("12345").subscribe(results => emits.push(results));

      expect(emits[0]).toEqual(
        {
          assemblyId: "assembly_1",
          assemblyType: "C",
          components: [
            {
              componentId: "comp1",
              componentName: "3/4\"",
              calculationType: "Count",
              quantity: 1,
              frequency: 1,
              catalogNumber: "SCH16B",
              productName: "1-Piece Strut Clamp - Zinc Plated",
              componentGroup: "Hangers",
              productClass: "Clamps",
              productType: "1-Piece Strut Clamp",
              productLine: "Zinc Plated Steel Strut Clamps",
              material: "Steel",
              manufacturerName: "ERICO",             
              pricing: {
                provider: "traser",
                list: 172.6200,
                currency: "USD",
                uom: "C",
                uomQuantity: 100,
              },
              labor: {
                provider: "accubid",
                value: 5.1000,
                uom: "C",
                uomQuantity:100
              }
            },
            {
              componentId: "comp2",
              componentName: "1-5/8\" D",
              calculationType: "Count",
              quantity: 2,
              frequency: 1,
              catalogNumber: "B24-120-GLV",
              productName: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
              componentGroup: "Hardware",
              productLine: "Pre-Galvanized Steel Strut & Fittings",
              productClass: "Metal Framing Channel",
              productType: "Solid Channel",
              manufacturerName: "B-Line",               
              material: "Steel",  
              pricing: {
                provider: "traser",
                list: 488.0000,
                currency: "USD",
                uom: "C",
                uomQuantity: 100,
              },
              labor: {
                provider: "accubid",
                value: 10.000,
                uom: "C",
                uomQuantity:100
              }              
            },
            {
              componentId: "comp3",
              componentName: "3/8-16 x 2-1/4\"",
              calculationType: "Count",
              quantity: 3,
              frequency: 1,
              catalogNumber: "7410SD1",
              productName: "Stud (Wedge) Anchor - Plated Steel",
              componentGroup: "Hardware",
              productLine: "Plated Steel Anchors",
              productClass: "Anchors",
              productType: "Wedge Anchor",
              manufacturerName: "Powers Fasteners",               
              material: "Steel",               
              pricing: {
                provider: "traser",
                list: 53.5754,
                currency: "USD",
                uom: "C",
                uomQuantity: 100,
              },
              labor: {
                provider: "accubid",
                value: 12.0000,
                uom: "C",
                uomQuantity:100
              }              
            }
          ]
        });
    });
  });

  describe('mapItemDetailsToAssemblyComponent', () => {
    it('should throw an error if item details is null', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);
      
      expect(() => subject.mapItemDetailsToAssemblyComponent(null,null)).toThrowError();
    });

    it('should not set the pricing and labor if not provided in the item details information', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent({componentId: "test1"}, []);
      
      expect(result).toEqual(<any>{
        componentId: "test1",
        componentName: undefined,
        calculationType: undefined,
        quantity: undefined,
        frequency: undefined,
        catalogNumber: undefined,
        productName: undefined,
        componentGroup: undefined,
        productClass: undefined,
        productType: undefined,
        productLine: undefined,
        material: undefined,
        manufacturerName: undefined
      });
    });

    it('should not set the uom value for pricing if the uom value is null', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent({
        componentId: "test1",
        traser: {
          uom: null,
          listPrice: "125.3",
          currency: "USD",         
          uomQuantity: "100",
        },
        accubid: {
          uom: "  test  ",
          uomQuantity: "123.2",
          accubidLabor: "555"
        }
      }, []);
      
      expect(result).toEqual(<any>{
        componentId: "test1",
        componentName: undefined,
        calculationType: undefined,
        quantity: undefined,
        frequency: undefined,
        catalogNumber: undefined,
        productName: undefined,
        componentGroup: undefined,
        productClass: undefined,
        productType: undefined,
        productLine: undefined,
        material: undefined,
        manufacturerName: undefined,
        pricing: { provider: 'traser', list: 125.3, currency: "USD", uom: undefined, uomQuantity: 100 },
        labor: { provider: 'accubid', value: 555, uom: "test", uomQuantity: 123.2 },
      });
    });

    it('should not set the uom value for labor if the uom value is null', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchService);

      const result = subject.mapItemDetailsToAssemblyComponent({
        componentId: "test1",
        traser: {
          uom: "   500   ",
          listPrice: "125.3",
          currency: "USD",         
          uomQuantity: "100",
        },
        accubid: {
          uom: null,
          uomQuantity: "123.2",
          accubidLabor: "555"
        }
      }, []);
      
      expect(result).toEqual(<any>{
        componentId: "test1",
        componentName: undefined,
        calculationType: undefined,
        quantity: undefined,
        frequency: undefined,
        catalogNumber: undefined,
        productName: undefined,
        componentGroup: undefined,
        productClass: undefined,
        productType: undefined,
        productLine: undefined,
        material: undefined,
        manufacturerName: undefined,
        pricing: { provider: 'traser', list: 125.3, currency: "USD", uom: "500", uomQuantity: 100 },
        labor: { provider: 'accubid', value: 555, uom: undefined , uomQuantity: 123.2 },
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
        assemblyId: "01020002-0200-0500-0001-000404070507",
        assemblyType: "C",
        group: "Single Supports & Drop Hangers",
        subGroup: "Strut Clamp - Strut / Anchor (Count)",
        name: "1\" EMT Strut Clamp to Strut on Concrete",
        continent: "NA",
        countryCodes: [
            "US"
        ],
        tradeDisciplines: [
            "Electrical"
        ],
        components: [
          {
            componentId: "503a3d7a-ca50-4218-b2fb-6962ff7154ec",
            quantity: 1,
            frequency: 1,
          },
          {
            componentId: "c562041d-7894-4996-bba7-8d31b3f23459",
            quantity: 0.2,
            frequency: 1,
          },
          {
            componentId: "ec3b6a65-903c-4461-9c46-a9989d802429",
            quantity: 1,
            frequency: 1,
          }
        ]
      }

      const subject = TestBed.inject(AssemblyLibrarySearchService);
      subject.getAssembly("Test_id").subscribe((result) => results.push(result));

      const expectedUrl = `${config.assemblyServiceURI}/assembly/Test_id`;
      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(serverResponse);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(serverResponse);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });
});
