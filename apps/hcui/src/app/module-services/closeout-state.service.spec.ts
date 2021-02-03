import { provideMockStore } from '@ngrx/store/testing';
import { HideSystemsService } from '../services/hide-systems.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { CloseoutStateApiService } from './closeout-state.service';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';

describe('TakeoffStateService', () => {
  beforeEach(() => {
    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      }
    };

    TestBed.configureTestingModule({
      providers: [
        CloseoutStateApiService,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: LicenseFacade, useValue: {} },
        EstimateExportFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CloseoutStateApiService);
    expect(subject).toBeTruthy();
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, "checkHideSystems").and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.hideSystems$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
  it('should export estimate on click', () => {
    const exportEstimateFacade: EstimateExportFacade = TestBed.inject(EstimateExportFacade)
    const exportSpy = spyOn(exportEstimateFacade,'exportEstimate')

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimate: any = {}

    subject.exportEstimate(estimate);

    expect(exportSpy).toHaveBeenCalled();
  });

});
