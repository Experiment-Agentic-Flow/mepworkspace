import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { of } from 'rxjs';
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

    describe('search', () => {
        it('should return items matching the provided search term', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [

                        ]
                    }
                ]
            };

            const productLineSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of({ data: [] }));
            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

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
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [
                            {
                                metaData: {},
                                data: { productLine: "PROD_123456", typeName: "Common.Product" }
                            }
                        ]
                    }
                ]
            };

            const manaufacturerSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of({
                data: [
                    {
                        id: "PROD_123456",
                        attributeSets: [{
                            data: { name: "Test Product Line" }
                        }]
                    }
                ]
            }));

            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData[0].productLine).toEqual("Test Product Line");
        });

        it('should not set the productLine value if the productLineId on the item doesnt match a prodcutLineId in the productLineList', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [
                            {
                                metaData: {},
                                data: { productLine: "PROD_12345678910", typeName: "Common.Product" }
                            }
                        ]
                    }
                ]
            };

            const manaufacturerSpy = spyOn(subject, 'getAllEntitiesByType').and.returnValue(of({
                data: [
                    {
                        id: "PROD_123456",
                        attributeSets: [{
                            data: { name: "Test Product Line" }
                        }]
                    }
                ]
            }));

            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData[0].productLine).not.toEqual("Test Product Line");
        });
    });

    describe('searchHttpRequest', () => {
        it('should return items from the Topaz API matching the provided search term', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController);
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";


            let searchData: any;
            subject.searchHttpRequest(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{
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

            expect(searchData).toEqual(resultToReturnFromTopaz);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?count=100&offset=5&searchterms=search-term&backend=testDB');

        });
    });

    describe('getAllManufacturersForElectricalContent', () => {
        it('should return all manufacturers from the Topaz API ', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController);
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";
            let searchData: any;

            subject.getAllManufacturersForElectricalContent().subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities?&query=item.metadata.typeName==Common.Manufacturer&backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(searchData).toEqual(resultToReturnFromTopaz);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities?&query=item.metadata.typeName==Common.Manufacturer&backend=testDB');

        });
    });

    describe('getManufacturerDetails', () => {
        it('should return a specific manufacturer from the Topaz API ', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const httpTestingController = TestBed.get(HttpTestingController);
            const subject = TestBed.get(TopazSearchService);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";
            let searchData: any;

            subject.getManufacturerDetails("MAN_123456").subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            };

            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities/MAN_123456?backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(searchData).toEqual(resultToReturnFromTopaz);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(config.topazURI + '/Entities/MAN_123456?backend=testDB');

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
                measureType: undefined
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

        it('should return a TopazSearchResultsViewModel object setting, manufacturer longDescription size usaArticleNumber if the typeName is Common.Product', () => {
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
                measureType: "Count"
            });
        });


        it('should set longDescription if attributeSet.data.description is a string, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                description: "Test description"
                            }
                        }
                    ]
                })

            expect(mappedData.longDescription).toEqual("Test description");

        });

        it('should set longDescription to the master value if attributeSet.data.description is an object, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                description: {
                                    master: "master description",
                                    en: "en description"
                                }
                            }
                        }
                    ]
                })

            expect(mappedData.longDescription).toEqual("master description");

        });

        it('should set longDescription to the en value if attributeSet.data.description is an object and master is blank, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                description: {
                                    master: "",
                                    en: "en description"
                                }
                            }
                        }
                    ]
                })

            expect(mappedData.longDescription).toEqual("en description");

        });

        it('should set usCatalogueNumber if attributeSet.data.usaArticleNumber is a string, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                usaArticleNumber: "ArticleNumber"
                            }
                        }
                    ]
                })

            expect(mappedData.usCatalogueNumber).toEqual("ArticleNumber");

        });

        it('should set uscatalogueNumber to the master value if attributeSet.data.usaArticleNumber is an object, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                usaArticleNumber: {
                                    master: "master ArticleNumber",
                                    en: "en ArticleNumber"
                                }
                            }
                        }
                    ]
                })

            expect(mappedData.usCatalogueNumber).toEqual("master ArticleNumber");

        });

        it('should set usCatalogueNumber to the en value if attributeSet.data.usaArticleNumber is an object and master is blank, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567',
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                usaArticleNumber: {
                                    master: "",
                                    en: "en usaArticleNumber"
                                }
                            }
                        }
                    ]
                })

            expect(mappedData.usCatalogueNumber).toEqual("en usaArticleNumber");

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
                                unitPrice: 12345.96
                              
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
                unitPrice: 12345.96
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
                                unitPrice: 12345.96
                              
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
                unitPrice: 12345.96
            });
        });
    });
});

