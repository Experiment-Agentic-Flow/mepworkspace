import { TakeoffCustomItemsStateService } from './takeoff-custom-items-state.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

describe('TakeoffCustomItemsStateService', () => {
  let hcuiEstimatesFacade: HcuiEstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let contentViewTypeService: ContentViewTypeService;

  beforeEach(() => {
    hcuiEstimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(hcuiEstimatesFacade);
    hcuiEstimatesFacade.currency$ = EMPTY;

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = EMPTY;

    contentViewTypeService = MockService(ContentViewTypeService);
    spyOnAllFunctions(contentViewTypeService);
    contentViewTypeService.viewType$ = EMPTY;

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

  it('should return selectedEstimateId from HcuiEstimatesFacade', () => {

    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimateId$').and.returnValue(of('id'));

    const subject: TakeoffCustomItemsStateService = TestBed.inject(TakeoffCustomItemsStateService);

    const emit = [];
    subject.selectedEstimateId$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual('id');
  });
});
