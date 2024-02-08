import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { TakeoffCustomItemsStateService } from './takeoff-custom-items-state.service';

describe('TakeoffCustomItemsStateService', () => {
  let hcuiEstimatesFacade: HcuiEstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let contentViewTypeService: ContentViewTypeService;
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    hcuiEstimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(hcuiEstimatesFacade);
    hcuiEstimatesFacade.currency$ = EMPTY;
    hcuiEstimatesFacade.selectedEstimateId$ = EMPTY;

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = EMPTY;

    contentViewTypeService = MockService(ContentViewTypeService);
    spyOnAllFunctions(contentViewTypeService);
    contentViewTypeService.viewType$ = EMPTY;

    licenseFacade = MockService(LicenseFacade);
    spyOnAllFunctions(licenseFacade);
    licenseFacade.featureDevEditAssemblyAfterTO$ = EMPTY;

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
        TakeoffCustomItemsStateService,
        {
          provide: HcuiEstimatesFacade,
          useValue: hcuiEstimatesFacade,
        },
        {
          provide: MepAuthenticateFacade,
          useValue: mepAuthenticateFacade,
        },
        {
          provide: ContentViewTypeService,
          useValue: contentViewTypeService,
        },
        {
          provide: LicenseFacade,
          useValue: licenseFacade,
        },
        {
          provide: TakeoffOrchestratorFacade,
          useFactory: () => takeoffOrchestratorFacadeStub
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffCustomItemsStateService);
    expect(subject).toBeTruthy();
  });

  it('should set userId with the value from MepAuthenticateFacade', () => {
    const expected = 'user-id-1';
    mepAuthenticateFacade.userId$ = of('user-id-1');
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set contentViewType with the view type from ContentViewTypeService', () => {
    const expected = ContentViewType.NAElectrical;
    contentViewTypeService.viewType$ = of(ContentViewType.NAElectrical);
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.contentViewType$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set currencySymbol with the currency from HcuiEstimatesFacade', () => {
    hcuiEstimatesFacade.currency$ = of(Currency.USD);
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('should set featureDevEditAssemblyAfterTO with from LicenseFacade', () => {
    licenseFacade.featureDevEditAssemblyAfterTO$ = of(false);
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.featureDevEditAssemblyAfterTO$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(false);
  });

  it('should return selectedEstimateId from HcuiEstimatesFacade', () => {

    hcuiEstimatesFacade.selectedEstimateId$ = of('id');

    const subject: TakeoffCustomItemsStateService = TestBed.inject(TakeoffCustomItemsStateService);

    const emit = [];
    subject.selectedEstimateId$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual('id');
  });

  it('should set isDeleteTakeoffSuccessfully with value from TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(true));
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.isDeleteTakeoffSuccessfully$.subscribe((res) => result.push(res));

    expect(result[0]).toBeTruthy();
  });

  it('should set deleteErrorInformation with value from TakeoffOrchestratorFacade', () => {
    const expectedValue = { errorMessage: 'error on delete' };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'deleteErrorInformation$').and.returnValue(of(expectedValue));
    const subject = TestBed.inject(TakeoffCustomItemsStateService);

    const result = [];
    subject.deleteErrorInformation$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedValue);
  });
});
