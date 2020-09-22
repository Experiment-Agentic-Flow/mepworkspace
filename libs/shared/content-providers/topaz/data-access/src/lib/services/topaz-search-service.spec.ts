import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { of, BehaviorSubject } from 'rxjs';
import { TopazDataAccessConfig } from '../..';
import { HttpClient } from '@angular/common/http';
import { TopazSearchService } from './topaz-search.service';
import { TopazSearchResultsViewModel } from '../models/topaz-search-view.model';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

const config: TopazDataAccessConfig = <any>{};


describe('TopazSearchService', () => {
    beforeEach(() => {



        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                TopazSearchService,
                { provide: TopazDataAccessConfig, useFactory: () => config },

            ]
        })
    });

    it('should be created', () => {
        const subject = TestBed.get(TopazSearchService);
        expect(subject).toBeTruthy();
    });
    describe('productLines$', () => {

        it('should call getAllEntitiesByType and return a list of productlines if productLinesLoded is false', () => {
            const subject = TestBed.get(TopazSearchService);
            const resultToReturn = <any>[
                {
                    id: 'TEST_12345',
                    attributeSets: [

                    ]
                }
            ];

            const getAllEntitiesByTypeSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of([]));

            subject.productLines$.subscribe(() => expect(getAllEntitiesByTypeSpy).toHaveBeenCalledTimes(1));
        });

        it('should not call getAllEntitiesByType and return a list of productlines in memory if productLinesLoded is true', () => {
            const subject = TestBed.get(TopazSearchService);

            subject.productLines = ['test data']

            const getAllEntitiesByTypeSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of(['notcalled']));
            const emits = [];

            subject.productLinesLoaded.next(true);

            subject.productLines$.subscribe((products) => {
                emits.push(products);

                expect(getAllEntitiesByTypeSpy).not.toHaveBeenCalled();
            });

            expect(emits[0]).toEqual(['test data']);
        });

    });

    describe('search', () => {
        it('should return items matching the provided search term', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturn = <any>[
                {
                    id: 'TEST_12345',
                    attributeSets: [

                    ]
                }
            ];

            spyOn(subject, 'getAllEntitiesByType').and.returnValue(of([]));
            spyOn(subject, 'getAllItemsBySearchTerm').and.returnValue(of(resultToReturn));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData).toEqual(<any>[{
                fittingEntryID: 'TEST_12345'
            }]);
        });

        it('should set the value productLine if the productLineId on the item matches the productLine Id in the productLineList', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturn = <any>[
                {
                    id: 'TEST_12345',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_123456", typeName: "Common.Product" }
                        }
                    ]
                }
            ];


            const manaufacturerSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of([
                {
                    id: "PROD_123456",
                    attributeSets: [{
                        data: { name: "Test Product Line" }
                    }]
                }
            ]
            ));

            const topazSearchHttpSpy = spyOn(subject, 'getAllItemsBySearchTerm').and.returnValue(of(resultToReturn));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData[0].productLine).toEqual("Test Product Line");
        });

        it('should not set the productLine value if the productLineId on the item doesnt match a prodcutLineId in the productLineList', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturnFromTopaz = <any>[
                {
                    id: 'TEST_12345',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_12345678910", typeName: "Common.Product" }
                        }
                    ]
                }
            ];


            spyOn(subject, 'getAllEntitiesByType').and.returnValue(of([
                {
                    id: "PROD_123456",
                    attributeSets: [{
                        data: { name: "Test Product Line" }
                    }]
                }
            ]
            ));

            const topazSearchHttpSpy = spyOn(subject, 'getAllItemsBySearchTerm').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData[0].productLine).not.toEqual("Test Product Line");
        });
    });

    describe('getAllItemsBySearchTerm', () => {
        it('should return items from the Topaz API matching the provided search term', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController);
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";


            let searchData: any;
            subject.getAllItemsBySearchTerm(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{
                first: 0,
                count: 500,
                more: false,
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [

                        ]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=100&offset=5&searchterms=search-term&backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(searchData).toEqual([
                {
                    id: 'TEST_12345',
                    attributeSets: [

                    ]
                }
            ]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=100&offset=5&searchterms=search-term&backend=testDB');

        });

        it('should recursively call the Topaz API in batches until there are no more results', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController) as HttpTestingController;
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";


            let searchData: any;
            subject.getAllItemsBySearchTerm(<any>{ searchWords: 'search-term', recordCount: 500, startRecordIndex: 0 }).subscribe(result => (searchData = result));
            const firstResultToReturnFromTopaz = <any>{
                first: 0,
                count: 100,
                more: true,
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [

                        ]
                    }
                ]
            };

            const secondResultToReturnFromTopaz = <any>{
                first: 101,
                count: 100,
                more: false,
                data: [
                    {
                        id: 'TEST_56761',
                        attributeSets: [

                        ]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=500&offset=0&searchterms=search-term&backend=testDB');
            testRequest.flush(firstResultToReturnFromTopaz);

            const testRequest2 = httpTestingController.expectOne(config.topazURI + '/Entities?count=500&offset=100&searchterms=search-term&backend=testDB');
            testRequest2.flush(secondResultToReturnFromTopaz);
            expect(searchData).toEqual([
                {
                    id: 'TEST_12345',
                    attributeSets: [

                    ]
                },
                {
                    id: 'TEST_56761',
                    attributeSets: [

                    ]
                }
            ]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest2.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=500&offset=0&searchterms=search-term&backend=testDB');
            expect(testRequest2.request.url).toEqual(config.topazURI + '/Entities?count=500&offset=100&searchterms=search-term&backend=testDB');
        });
    });

    describe('getAllEntitiesByType', () => {
        it('should return all entities of a certain type from the Topaz API ', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController);
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";
            let searchData: any;

            subject.getAllEntitiesByType("TEST.TYPE").subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{
                first: 0,
                count: 500,
                more: false,
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=500&offset=0&query=item.metadata.typeName==TEST.TYPE&backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(searchData).toEqual([
                {
                    id: "MAN_123456",
                    attributeSets: [{
                        data: { name: "Test Manufacturer" }
                    }]
                }
            ]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=500&offset=0&query=item.metadata.typeName==TEST.TYPE&backend=testDB');

        });

        it('should recursively call the Topaz API in batches until there are no more results', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController) as HttpTestingController;
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";


            let searchData: any;
            subject.getAllEntitiesByType("TEST.TYPE").subscribe(result => (searchData = result));
            const firstResultToReturnFromTopaz = <any>{
                first: 0,
                count: 100,
                more: true,
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            };

            const secondResultToReturnFromTopaz = <any>{
                first: 100,
                count: 500,
                more: false,
                data: [
                    {
                        id: "MAN_56789",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=500&offset=0&query=item.metadata.typeName==TEST.TYPE&backend=testDB');
            testRequest.flush(firstResultToReturnFromTopaz);

            const testRequest2 = httpTestingController.expectOne(config.topazURI + '/Entities?count=500&offset=100&query=item.metadata.typeName==TEST.TYPE&backend=testDB');
            testRequest2.flush(secondResultToReturnFromTopaz);
            expect(searchData).toEqual([
                {
                    id: "MAN_123456",
                    attributeSets: [{
                        data: { name: "Test Manufacturer" }
                    }]
                },
                {
                    id: "MAN_56789",
                    attributeSets: [{
                        data: { name: "Test Manufacturer" }
                    }]
                }
            ]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest2.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=500&offset=0&query=item.metadata.typeName==TEST.TYPE&backend=testDB');
            expect(testRequest2.request.url).toEqual(config.topazURI + '/Entities?count=500&offset=100&query=item.metadata.typeName==TEST.TYPE&backend=testDB');
        });
    });

    describe('getItemSetBySearchTerm', () => {
        it('should call the Topaz service passing in parameters and returning a set of items', () => {

            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const httpTestingController = TestBed.get(HttpTestingController);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";

            let itemSetData;

            subject.getItemSetBySearchTerm("test", 100, 52).subscribe(result => (itemSetData = result));
            const resultToReturnFromTopaz = <any>[{
                id: 'ITEM_123456',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_123456", typeName: "Common.Product" }
                        }
                    ]
                },
                {
                    id: 'ITEM_567894',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_123456", typeName: "Common.Product" }
                        }
                    ]
                }
            ];

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=100&offset=52&searchterms=test&backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(itemSetData).toEqual(<any>[{
                    id: 'ITEM_123456',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_123456", typeName: "Common.Product" }
                        }
                    ]
                },
                {
                    id: 'ITEM_567894',
                    attributeSets: [
                        {
                            metaData: {},
                            data: { productLine: "PROD_123456", typeName: "Common.Product" }
                        }
                    ]
                }
            ]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=100&offset=52&searchterms=test&backend=testDB');
        });


    });

    describe('getEntitySetByType', () => {
        it('should call the Topaz service with the passed in parameters and returning a set of entity types', () => {

            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const httpTestingController = TestBed.get(HttpTestingController);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";

            let itemTypeSetData;

            subject.getEntitySetByType("test_type", 57, 102).subscribe(result => (itemTypeSetData = result));
            const resultToReturnFromTopaz = <any>["type_1","type_2"];

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?count=57&offset=102&query=item.metadata.typeName==test_type&backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(itemTypeSetData).toEqual( <any>["type_1","type_2"]);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=57&offset=102&query=item.metadata.typeName==test_type&backend=testDB');
        });
    });

    describe('getEntityDetails', () => {
        it('should call the Topaz service with the passed in parameters and returning a set of entity types', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const httpTestingController = TestBed.get(HttpTestingController);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";

            let itemTypeSetData;

            subject.getEntityDetails("1234567891011").subscribe(result => (itemTypeSetData = result));
            const resultToReturnFromTopaz = <any>{
                id: '1234567891011',
                attributeSets: [
                    {
                        metaData: {},
                        data: { productLine: "PROD_123456", typeName: "Common.Product" }
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities/1234567891011?backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(itemTypeSetData).toEqual(<any>{

                id: '1234567891011',
                attributeSets: [
                    {
                        metaData: {},
                        data: { productLine: "PROD_123456", typeName: "Common.Product" }
                    }
                ]
            });

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities/1234567891011?backend=testDB');
        });
    });



    describe('getItemDetails', () => {
        it('should return a specific item from the Topaz API by its id and call getEntityDetails with the productLineId to set the ProductLine value', () => {

            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const httpTestingController = TestBed.get(HttpTestingController);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";

            let searchData;

            const entitySpy = spyOn(subject, 'getEntityDetails').and.returnValue(of({

                id: 'PROD_123456',
                attributeSets: [{
                    data: { name: "Test ProductLine" }
                }]
            }));

            subject.getItemDetails("ITEM_123456").subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{

                id: 'ITEM_123456',
                attributeSets: [
                    {
                        metaData: {},
                        data: { productLine: "PROD_123456", typeName: "Common.Product" }
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities/ITEM_123456?backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(entitySpy).toHaveBeenCalledWith("PROD_123456")

            expect(searchData).toEqual(<any>{
                fittingEntryID: 'ITEM_123456',
                productLine: "Test ProductLine",
                size: 'No Size',
                productLineId: "PROD_123456",
                manufacturerName: undefined,
                longDescription: undefined,
                usCatalogueNumber: undefined,
                canCatalogueNumber: undefined,
                itemType: undefined,
                measureType: undefined,
                product: undefined
            });

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities/ITEM_123456?backend=testDB');

        });


    });


    describe('mapTopazToSearchResultViewModel', () => {
        it('should return an empty TopazSearchResultsViewModel object if topazItem is null, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(null)

            expect(mappedData).toEqual(<any>{});
        });

        it('should return a TopazSearchResultsViewModel object setting just the fittingEntryId to the id of the topazItem if attrributeSets is null, ', () => {

            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel({ id: '12344567' })

            expect(mappedData).toEqual(<any>{ fittingEntryID: '12344567' });
        });

        it('should return a TopazSearchResultsViewModel object setting just the fittingEntryId to the id of the topazItem if attrributeSets is a blank array, ', () => {

            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel({ id: '12344567', attributeSets: [] })

            expect(mappedData).toEqual(<any>{ fittingEntryID: '12344567' });
        });

        it('should return a TopazSearchResultsViewModel object setting just the fittingEntryId to the id of the topazItem if attrributeSet.data is null, ', () => {

            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel({ id: '12344567', attributeSets: [{ data: null }] })

            expect(mappedData).toEqual(<any>{ fittingEntryID: '12344567' });
        });

        it('should return a TopazSearchResultsViewModel object setting just the fittingEntryId to the id of the topazItem if attrributeSet.data.typeName is null, ', () => {

            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel({ id: '12344567', attributeSets: [{ data: { typeName: null } }] })

            expect(mappedData).toEqual(<any>{ fittingEntryID: '12344567' });
        });

        it('should return a TopazSearchResultsViewModel object setting, multiple values if the typeName is Common.Product', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturerName: "test man",
                                description: "Test description",
                                name: "test size",
                                usaArticleNumber: "123446556",
                                canArticleNumber: "can_456789378",
                                productClass: "Test class",
                                productLine: "Prod_123345",
                                measureType: "Count"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                manufacturerName: "test man",
                longDescription: "Test description",
                size: "test size",
                usCatalogueNumber: "123446556",
                canCatalogueNumber: "can_456789378",
                itemType: "Test class",
                productLineId: "Prod_123345",
                measureType: "Count",
                product: "Test class"
            });
        });



        it('should set size to "No Size" if name is falsy', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                name: ""
                            }
                        }
                    ]
                })

            expect(mappedData.size).toEqual("No Size");
        });

        it('should remove extra speech marks that represent the inch notation from size', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                name: '10" * 20" * 40" * 900"',
                            }
                        }
                    ]
                })

            expect(mappedData.size).toEqual('10 * 20 * 40 * 900');
        });


        it('should return a TopazSearchResultsViewModel object setting, multiple values if the typeName is MEP.Labor.Accubid, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'MEP.Labor.Accubid',
                                accubidLabor: "1 hr",
                                uom: "Each"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                trimbleLabor: "1 hr",
                laborUnit: "Each"
            });
        });

        it('should return a TopazSearchResultsViewModel object without a repeated manufacturerName', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturerName: "test - test",
                                description: "Test description",
                                name: "test size",
                                usaArticleNumber: "123446556",
                                canArticleNumber: "can_456789378",
                                productClass: "Test class",
                                productLine: "Prod_123345",
                                measureType: "Count"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                manufacturerName: "test",
                longDescription: "Test description",
                size: "test size",
                usCatalogueNumber: "123446556",
                canCatalogueNumber: "can_456789378",
                itemType: "Test class",
                productLineId: "Prod_123345",
                measureType: "Count",
                product: "Test class"
            });
        });

        it('should return a TopazSearchResultsViewModel object with a repeated manufacturerName if it is not exact', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturerName: "test - test name",
                                description: "Test description",
                                name: "test size",
                                usaArticleNumber: "123446556",
                                canArticleNumber: "can_456789378",
                                productClass: "Test class",
                                productLine: "Prod_123345",
                                measureType: "Count"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                manufacturerName: "test - test name",
                longDescription: "Test description",
                size: "test size",
                usCatalogueNumber: "123446556",
                canCatalogueNumber: "can_456789378",
                itemType: "Test class",
                productLineId: "Prod_123345",
                measureType: "Count",
                product: "Test class"
            });
        });

        it('should return a TopazSearchResultsViewModel object setting, multiple values if the typeName is MEP.Pricing.TradeService, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'MEP.Pricing.TradeService',
                                usaColumn3Price: 12345.56,
                                canColumn3Price: 8964.56,
                                unitOfMeasure: "test unit",
                                unitPrice: 12345.96,
                                unitOfMeasurequantity:2
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                usPrice: 12345.56,
                canPrice: 8964.56,
                priceUnit: "test unit",
                netPrice: 12345.56,
                unitPrice: 12345.96,
                priceLabor: 2
            });
        });

        it('should return a TopazSearchResultsViewModel object with all values set if a topazitem with multiple attribute sets is passed in, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturerName: "test man",
                                description: "Test description",
                                name: "test size",
                                usaArticleNumber: "123446556",
                                canArticleNumber: "can_456789378",
                                productClass: "Test class",
                                productLine: "Prod_123345",
                                measureType: "Count"

                            }
                        },
                        {
                            data: {
                                typeName: 'MEP.Labor.Accubid',
                                accubidLabor: "1 hr",
                                uom: "Each"
                            }
                        },
                        {
                            data: {
                                typeName: 'MEP.Pricing.TradeService',
                                usaColumn3Price: 12345.56,
                                canColumn3Price: 8964.56,
                                unitOfMeasure: "test unit",
                                unitPrice: 12345.96,
                                unitOfMeasurequantity: 6
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{
                fittingEntryID: '12344567',
                manufacturerName: "test man",
                longDescription: "Test description",
                size: "test size",
                usCatalogueNumber: "123446556",
                canCatalogueNumber: "can_456789378",
                itemType: "Test class",
                productLineId: "Prod_123345",
                measureType: "Count",
                trimbleLabor: "1 hr",
                laborUnit: "Each",
                usPrice: 12345.56,
                canPrice: 8964.56,
                priceUnit: "test unit",
                netPrice: 12345.56,
                unitPrice: 12345.96,
                product: "Test class",
                priceLabor: 6
            });
        });
    });

    describe('getValueAsTranslatedString', () => {

        it('should return undefined if value is undefined  , ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString(undefined);

            expect(returnedValue).toEqual(undefined);

        });

        it('should return "" if a blank string ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString("");

            expect(returnedValue).toEqual("");

        });

        it('should return a the string passed in if value is a string ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString("TEST");

            expect(returnedValue).toEqual("TEST");

        });


        it('should return the master value if value passed in is an object, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString(

                {
                    master: "master description",
                    en: "en description"
                }
            );

            expect(returnedValue).toEqual("master description");
        });

        it('should return the en value if value passed in is an object and master is blank, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString(
                {
                    master: "",
                    en: "en description"
                }
            );

            expect(returnedValue).toEqual("en description");
        });

        it('should return an empty string if the value passed in is an object and master and en is blank, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const returnedValue = subject.getValueAsTranslatedString(
                {
                    master: "",
                    en: ""
                }
            );

            expect(returnedValue).toEqual("");
        });

    });

});

