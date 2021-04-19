import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ProcurementListsFeatureStateService } from './procurement-lists-feature-state.service';
import { TestBed } from '@angular/core/testing';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EMPTY, of } from 'rxjs';

describe('ProcurementListsFeatureStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    get token$() {
      return EMPTY;
    },
  };
  const contentViewTypeServiceStub = <any>{
    get viewType$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProcurementListsFeatureStateService,
        {
          provide: ContentViewTypeService,
          useFactory: () => contentViewTypeServiceStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
      ],
    });
  });

  it('should set the accessToken$ with the token from mepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expectedAccessToken = 'accessToken';
    spyOnProperty(mepAuthenticateFacade, 'token$').and.returnValue(of(expectedAccessToken));

    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.accessToken$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAccessToken);
  });

  it('should set the selectedEsitmateId$ with the hardcoded desired value', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.selectedEstimateId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('75db3ee2-c57b-456f-850a-8d92f4f20d2f');
  });

  it('should set the content view type with the one returned by contentViewTypeService', () => {
    const contentViewTypeService: ContentViewTypeService = TestBed.inject(ContentViewTypeService);
    const expectedViewType = 'viewType';
    spyOnProperty(contentViewTypeService, 'viewType$').and.returnValue(of(expectedViewType));

    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.contentViewType$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedViewType);
  });

  it('should set currencySymbol$ with an observable of GBP symbol', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    const result = [];
    service.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('£');
  });

  it('should set alive to false on ngOnDestroy', () => {
    const service: ProcurementListsFeatureStateService = TestBed.inject(ProcurementListsFeatureStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });
});
