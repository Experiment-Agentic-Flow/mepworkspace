import { EstimatesFacade } from '../../+state/estimates/estimates/estimates.facade';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsSearchService } from './luckinsSearch.service';
import { LogsFacade } from '@hcworkspace/logger';
import { MeasurementSystem } from '../../+state/estimates/estimates/estimates.reducer';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { PersistConfigService } from '../../config/services/persist-config.service';

const config: PersistConfig = <any>{};

describe('LuckinsSearchService', () => {
  const estimatesFacadeStub: EstimatesFacade = <any>{
    get loaded$() {
      return of();
    },
    get allEstimates$() {
      return of();
    },
    get selectedEstimates$() {
      return of();
    },
    get selectedEstimateMeasurementSystem$() {
      return of();
    }
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        LuckinsSearchService,
        { provide: PersistConfigService, useFactory: () => config },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade }
      ]
    }));

  it('should be created', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    expect(service).toBeTruthy();
  });

  it('should getContentData()', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    config.luckinsURI = "https://dev-services.trimbleplatform.ninja/luckinsservice"

    const estimatesFacade = TestBed.get(EstimatesFacade);
    const estimatesFacadeSpy = spyOnProperty(estimatesFacade, 'selectedEstimateMeasurementSystem$').and.returnValue(
      of(MeasurementSystem.MetricScale)
    );

    const dataFilter: FittingDataFilter = {
      manufacturerID: 888,
      productDisciplineID: 3,
      recordCount: 100,
      unitsOriginID: 8,
      searchWords: 'test',
      startRecordIndex: 0
    };

    const result = service.getContentData(dataFilter);
    expect(result).toBeTruthy();

    result.subscribe();

    const testRequest = httpTestingController.expectOne(config.luckinsURI + '/consumer');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(config.luckinsURI + '/consumer');

    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });
});
