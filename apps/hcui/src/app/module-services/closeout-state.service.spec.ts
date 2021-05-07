import { provideMockStore } from '@ngrx/store/testing';
import { HideSystemsService } from '../services/hide-systems.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { CloseoutStateApiService } from './closeout-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';

describe('TakeoffStateService', () => {
  beforeEach(() => {
    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      },
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      get featureBaseManageWBS$() {
        return EMPTY;
      },
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        CloseoutStateApiService,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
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

  it('should set isBaseManageWbsEnabled$ to value of featureBaseManageWBS$ from the LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureBaseManageWBS$').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.isBaseManageWbsEnabled$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});
