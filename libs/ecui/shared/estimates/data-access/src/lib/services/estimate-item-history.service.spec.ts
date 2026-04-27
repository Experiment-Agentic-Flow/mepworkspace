import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from "@angular/common/http";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { EstimatesConfig } from '../config/estimate.config';
import { EstimateItemHistoryService } from './estimate-item-history.service';

describe('EstimateItemHistoryService', () => {
    const config: EstimatesConfig = <any>{
        estimateItemURI: 'https://dev-eihTest'
    };

    beforeEach(() => TestBed.configureTestingModule({
        providers: [
            provideHttpClient(),
            provideHttpClientTesting(),
            { provide: EstimatesConfig, useFactory: () => config }
        ]
    }));

    describe('service creation', () => {
        it('should be created', () => { // COVERAGE_ONLY
            const service = TestBed.inject(EstimateItemHistoryService);
            expect(service).toBeTruthy();
        });
    });

    describe('getItemsHistory', () => {
        it('should get items history', () => {
            const service = TestBed.inject(EstimateItemHistoryService);
            const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

            const itemIds = ['1', '2', '3'];
            const results = [];
            service.getItemsHistory(itemIds).subscribe(result => {
                results.push(result);
            });

            const testRequest = httpTestingController.expectOne(req => 
                req.url === `${config.estimateItemURI}/history` &&
                req.params.getAll('itemIds').length === 3 &&
                req.params.getAll('itemIds').includes('1') &&
                req.params.getAll('itemIds').includes('2') &&
                req.params.getAll('itemIds').includes('3')
            );
            testRequest.flush([[]]);

            expect(results).toBeDefined();
            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/history`);
            expect(testRequest.request.params.getAll('itemIds')).toEqual(itemIds);
        });

        it('should use custom languageId from localStorage in Accept-Language header', () => {
            const service = TestBed.inject(EstimateItemHistoryService);
            const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

            // Set languageId in localStorage
            const customLanguageId = 'es-ES';
            spyOn(localStorage, 'getItem').and.returnValue(customLanguageId);

            const itemIds = ['1', '2'];
            service.getItemsHistory(itemIds).subscribe();

            const testRequest = httpTestingController.expectOne(req => 
                req.url === `${config.estimateItemURI}/history` &&
                req.params.getAll('itemIds').length === 2
            );

            // Verify the Accept-Language header matches the custom languageId
            expect(testRequest.request.headers.get('Accept-Language')).toEqual(customLanguageId);
            expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
            expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');

            testRequest.flush([[]]);
        });
    });
});

// No need to derive from CurdServiceStub since EihSvc doesn't have normal CRUD
export class EstimateItemHistoryServiceStub {
    static provide() { return { provide: EstimateItemHistoryService, useFactory: () => new EstimateItemHistoryServiceStub() } }
    getForEstimate(estimateId: string) { return of([]) }
    getItemsHistory(itemIds: string[]) { return of([[]]) }
}
