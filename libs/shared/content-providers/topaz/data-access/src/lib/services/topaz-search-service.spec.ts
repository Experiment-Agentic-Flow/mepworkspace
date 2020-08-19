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

            const manaufacturerSpy = spyOn(subject, 'getAllManufacturersForElectricalContent').and.returnValue(of({ data: [] }));
            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData).toEqual(<any>[{
                fittingEntryID: 'TEST_12345'
            }]);
        });

        it('should set the manufacturer name if the manufacturersId on the item matches the manufacturerId in the manufacturersList', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [
                            {
                                metaData: {},
                                data: { manufacturer: "MAN_123456", typeName: "Common.Product" }
                            }
                        ]
                    }
                ]
            };

            const manaufacturerSpy = spyOn(subject, 'getAllManufacturersForElectricalContent').and.returnValue(of({
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            }));

            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData).toEqual(<any>[{
                fittingEntryID: 'TEST_12345',
                manufacturerName: "Test Manufacturer",
                manufacturerId: 'MAN_123456',                
                size: 'No Size',                
            }]);
        });

        it('should not set the manufacturer name if the manufacturersId on the item matches the manufacturerId in the manufacturersList', () => {
            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const resultToReturnFromTopaz = <any>{
                data: [
                    {
                        id: 'TEST_12345',
                        attributeSets: [
                            {
                                metaData: {},
                                data: { manufacturer: "MAN_000123456", typeName: "Common.Product" }
                            }
                        ]
                    }
                ]
            };

            const manaufacturerSpy = spyOn(subject, 'getAllManufacturersForElectricalContent').and.returnValue(of({
                data: [
                    {
                        id: "MAN_123456",
                        attributeSets: [{
                            data: { name: "Test Manufacturer" }
                        }]
                    }
                ]
            }));

            const topazSearchHttpSpy = spyOn(subject, 'searchHttpRequest').and.returnValue(of(resultToReturnFromTopaz));

            let searchData: TopazSearchResultsViewModel[];
            subject.search(<any>{ searchWords: 'search-term', recordCount: 100, startRecordIndex: 5 }).subscribe(result => (searchData = result));

            expect(searchData.length).toBe(1);
            expect(searchData).toEqual(<any>[{
                fittingEntryID: 'TEST_12345',
                manufacturerId: 'MAN_000123456',               
                size: 'No Size'                
            }]);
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
        it('should return a specific item from the Topaz API by its id and call getManufacturerDetails with the manufacturerId to set the manufacturer name', () => {

            const config = TestBed.get(TopazDataAccessConfig);
            const subject = TestBed.get(TopazSearchService);
            const httpTestingController = TestBed.get(HttpTestingController);

            config.topazURI = 'https://dev-topazserviceTest';
            config.topazDB = "testDB";

            let searchData;

            const manaufacturerSpy = spyOn(subject, 'getManufacturerDetails').and.returnValue(of({

                id: 'MAN_123456',
                attributeSets: [{
                    data: { name: "Test Manufacturer" }
                }]
            }));

            subject.getItemDetails("ITEM_123456").subscribe(result => (searchData = result));
            const resultToReturnFromTopaz = <any>{

                id: 'ITEM_123456',
                attributeSets: [
                    {
                        metaData: {},
                        data: { manufacturer: "MAN_123456", typeName: "Common.Product" }
                    }
                ]
            };



            const testRequest = httpTestingController.expectOne(config.topazURI + '/Entities/ITEM_123456?backend=testDB');
            testRequest.flush(resultToReturnFromTopaz);

            expect(manaufacturerSpy).toHaveBeenCalledWith("MAN_123456")

            expect(searchData).toEqual(<any>{
                fittingEntryID: 'ITEM_123456',
                manufacturerId: 'MAN_123456',
                manufacturerName: 'Test Manufacturer',
                size: 'No Size',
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

        it('should return a TopazSearchResultsViewModel object setting, manufacturer longDescription size usaArticleNumber if the typeName is Common.Product, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567', 
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturer: "test man id",
                                description: "Test description",
                                nominalSize: "test size",
                                usaArticleNumber: "123446556"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{ 
                fittingEntryID: '12344567',
                manufacturerId: "test man id",
                longDescription: "Test description",
                size: "test size",
                catalogueNumber: "123446556"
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

        it('should set catalogueNumber if attributeSet.data.usaArticleNumber is a string, ', () => {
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

            expect(mappedData.catalogueNumber).toEqual("ArticleNumber");              
            
        });

        it('should set catalogueNumber to the master value if attributeSet.data.usaArticleNumber is an object, ', () => {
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

            expect(mappedData.catalogueNumber).toEqual("master ArticleNumber");              
            
        });

        it('should set catalogueNumber to the en value if attributeSet.data.usaArticleNumber is an object and master is blank, ', () => {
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

            expect(mappedData.catalogueNumber).toEqual("en usaArticleNumber");              
            
        });


        it('should set size to "No Size" if nominalSize is falsy', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567', 
                    attributeSets: [
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturer: "test man id",
                                description: "Test description",
                                nominalSize: "",
                                usaArticleNumber: "123446556"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{ 
                fittingEntryID: '12344567',
                manufacturerId: "test man id",
                longDescription: "Test description",
                size: "No Size",
                catalogueNumber: "123446556"
            });
        });

        it('should return a TopazSearchResultsViewModel object setting, trimbleLabor if the typeName is MEP.Labor.Accubid, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567', 
                    attributeSets: [
                        {
                            data: {
                                typeName: 'MEP.Labor.Accubid',
                                accubidLabor: "test labor"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{ 
                fittingEntryID: '12344567',
                trimbleLabor: "test labor"
            });
        });

        it('should return a TopazSearchResultsViewModel object setting, price and priceUnit if the typeName is MEP.Pricing.TradeService, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567', 
                    attributeSets: [
                        {
                            data: {
                                typeName: 'MEP.Pricing.TradeService',
                                column3Price: "123.89",
                                unitOfMeasure: "each"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{ 
                fittingEntryID: '12344567',
                price: "123.89",
                priceUnit: "each"
            });
        });

        it('should return a TopazSearchResultsViewModel object with all values set if a topazitem with multipl attribute sets is passed in, ', () => {
            const subject = TestBed.get(TopazSearchService);
            const mappedData = subject.mapTopazToSearchResultViewModel(
                {
                    id: '12344567', 
                    attributeSets: [
                        {
                            data: {
                                typeName: 'MEP.Pricing.TradeService',
                                column3Price: "123.89",
                                unitOfMeasure: "each"
                            }
                        },
                        {
                            data: {
                                typeName: 'MEP.Labor.Accubid',
                                accubidLabor: "test labor"
                            }
                        },
                        {
                            data: {
                                typeName: 'Common.Product',
                                manufacturer: "test man id",
                                description: "Test description",
                                nominalSize: "",
                                usaArticleNumber: "123446556"
                            }
                        }
                    ]
                })

            expect(mappedData).toEqual(<any>{ 
                fittingEntryID: '12344567',
                manufacturerId: "test man id",
                longDescription: "Test description",
                size: "No Size",
                catalogueNumber: "123446556",
                price: "123.89",
                priceUnit: "each",
                trimbleLabor: "test labor"                
            });
        });
    });
});

