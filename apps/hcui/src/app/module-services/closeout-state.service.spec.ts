import { provideMockStore } from '@ngrx/store/testing';
import { HideSystemsService } from '../services/hide-systems.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { CloseoutStateApiService } from './closeout-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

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
      get featureNewApplicationNavigation$() {
        return EMPTY;
      },
      featureFlagData$: EMPTY,
    };

    const estimateFacadeStub: EstimatesFacade = <any>{
      get allEstimates$() {
        return EMPTY;
      },
      get currency$() {
        return EMPTY;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        CloseoutStateApiService,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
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

  it('should set featureWbs$ to value of featureWBS$ from the LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.featureWbs$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set allEstimates$ to value of allEstimates$ from the estimateFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.allEstimates$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([]);
  });

  it('should set currency$ to value of currency$ from the estimateFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'currency$').and.returnValue(of('USD'));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.currency$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('USD');
  });

  it('should set featureNewApplicationNavigation$ to value of featureNewApplicationNavigation$ from the licenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of('true'));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.featureNewApplicationNavigation$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('true');
  });
});
