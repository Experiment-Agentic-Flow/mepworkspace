import { provideMockStore } from '@ngrx/store/testing';
import { HideSystemsService } from '../services/hide-systems.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { CloseoutStateApiService } from './closeout-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('CloseoutStateService', () => {
  beforeEach(() => {
    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      },
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      get featureWBS$() {
        return EMPTY;
      },
      featureFlagData$: EMPTY,
    };
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      get totalLabor$() {
        return EMPTY;
      },
      get totalPrice$() {
        return EMPTY;
      },
      get drawingBreakdowns$() {
        return EMPTY;
      },
      get wbsBreakdowns$() {
        return EMPTY;
      },
      loadTotalLaborFromEstimateLineItem() {},
      loadTotalPriceFromEstimateLineItem() {},
      loadLaborDetailFromEstimateLineItem() {},
    };

    TestBed.configureTestingModule({
      providers: [
        CloseoutStateApiService,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub},
        EstimateExportFacade,
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CloseoutStateApiService);
    expect(subject).toBeTruthy();
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.hideSystems$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should export estimate on click', () => {
    const exportEstimateFacade: EstimateExportFacade = TestBed.inject(EstimateExportFacade);
    const exportSpy = spyOn(exportEstimateFacade, 'exportEstimate');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimate: any = {};

    subject.exportEstimate(estimate);

    expect(exportSpy).toHaveBeenCalled();
  });

  it('should load total labor from estimate line item', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const loadSpy = spyOn(estimateTakeoffFacade, 'loadTotalLaborFromEstimateLineItem');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimateId = 'test';

    subject.loadTotalLaborFromEstimateLineItem(estimateId);

    expect(loadSpy).toHaveBeenCalledWith(estimateId);
  });

  it('should load total price from estimate line item', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const loadSpy = spyOn(estimateTakeoffFacade, 'loadTotalPriceFromEstimateLineItem');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimateId = 'test';

    subject.loadTotalPriceFromEstimateLineItem(estimateId);

    expect(loadSpy).toHaveBeenCalledWith(estimateId);
  });

  it('should load labor detail from estimate line item', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const loadSpy = spyOn(estimateTakeoffFacade, 'loadLaborDetailFromEstimateLineItem');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimateId = 'test';

    subject.loadLaborDetailFromEstimateLineItem(estimateId);

    expect(loadSpy).toHaveBeenCalledWith(estimateId);
  });

  it('should set featureWbs$ to value of featureWBS$ from the LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.featureWbs$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});
