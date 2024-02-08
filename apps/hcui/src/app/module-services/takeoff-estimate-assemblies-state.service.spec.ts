import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffEstimateAssembliesStateService } from './takeoff-estimate-assemblies-state.service';

describe('TakeoffEstimateAssembliesStateService', () => {
  let hcuiEstimatesFacade: HcuiEstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    hcuiEstimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(hcuiEstimatesFacade);
    hcuiEstimatesFacade.selectedEstimateId$ = EMPTY;

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = EMPTY;

    const takeoffOrchestratorFacadeStub = <any>{
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      }
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffEstimateAssembliesStateService,
        {
          provide: HcuiEstimatesFacade,
          useValue: hcuiEstimatesFacade,
        },
        {
          provide: MepAuthenticateFacade,
          useValue: mepAuthenticateFacade,
        },
        {
          provide: TakeoffOrchestratorFacade,
          useFactory: () => takeoffOrchestratorFacadeStub
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffEstimateAssembliesStateService);
    expect(subject).toBeTruthy();
  });

  it('should set userId with the value from MepAuthenticateFacade', () => {
    const expected = 'user-id-1';
    mepAuthenticateFacade.userId$ = of('user-id-1');
    const subject = TestBed.inject(TakeoffEstimateAssembliesStateService);

    const result = [];
    subject.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should return selectedEstimateId from HcuiEstimatesFacade', () => {

    hcuiEstimatesFacade.selectedEstimateId$ = of('id');

    const subject: TakeoffEstimateAssembliesStateService = TestBed.inject(TakeoffEstimateAssembliesStateService);

    const emit = [];
    subject.selectedEstimateId$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual('id');
  });

  it('should set isDeleteTakeoffSuccessfully$ with the value from TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(true));
    const subject: TakeoffEstimateAssembliesStateService = TestBed.inject(TakeoffEstimateAssembliesStateService);

    const emit = [];
    subject.isDeleteTakeoffSuccessfully$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should set deleteErrorInformation$ with the value from TakeoffOrchestratorFacade', () => {
    const expectedValue = { errorMessage: 'error on delete' };
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'deleteErrorInformation$').and.returnValue(of(expectedValue));
    const subject: TakeoffEstimateAssembliesStateService = TestBed.inject(TakeoffEstimateAssembliesStateService);

    const emit = [];
    subject.deleteErrorInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(expectedValue);
  });
});
