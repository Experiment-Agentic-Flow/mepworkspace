import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { EcuiEstimatesConfig } from '../config/estimate.config';
import { EstimateItemHistoryService } from './estimate-item-history.service';
import { TrackableChangeDto } from '../models/dto/trackable-change-dto';

describe(EstimateItemHistoryService.name, () => {
    const config: EcuiEstimatesConfig = <any>{
        estimateItemURI: 'https://dev-eihTest'
    };

    beforeEach(() => TestBed.configureTestingModule({
        imports: [HttpClientModule, HttpClientTestingModule],
        providers: [{ provide: EcuiEstimatesConfig, useFactory: () => config }]
    }));

    it('should be created', () => {
        const service = TestBed.inject(EstimateItemHistoryService);
        expect(service).toBeTruthy();
    });

    it('should get for estimate', () => {
        const service = TestBed.inject(EstimateItemHistoryService);
        const httpTestingController = TestBed.inject(HttpTestingController);

        const results = [];
        service.getForEstimate('1').subscribe(result => {
            results.push(result);
        });

        const testRequest = httpTestingController.expectOne(`${config.estimateItemURI}/history/estimate/1`);
        testRequest.flush([]);

        expect(results).toBeDefined();
        expect(testRequest.request.method).toEqual('GET');
        expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/history/estimate/1`);
    });

    it('should get for item', () => {
        const service = TestBed.inject(EstimateItemHistoryService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const results = [];
        service.getForItem('1').subscribe(result => {
            results.push(result);
        });

        const testRequest = httpTestingController.expectOne(`${config.estimateItemURI}/history/estimateitem/1`);
        testRequest.flush([new TrackableChangeDto()]);

        expect(results).toBeDefined();
        expect(testRequest.request.method).toEqual('GET');
        expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/history/estimateitem/1`);
    });
});

// No need to derive from CurdServiceStub since EihSvc doesn't have normal CRUD
export class EstimateItemHistoryServiceStub {
    static provide() { return { provide: EstimateItemHistoryService, useFactory: () => new EstimateItemHistoryServiceStub() } }
    getForEstimate(estimateId: string) { return of([]) }
    getForItem(estimateItemId: string) { return of([]) }
}
