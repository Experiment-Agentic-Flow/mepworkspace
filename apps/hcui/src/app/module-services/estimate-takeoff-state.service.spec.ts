import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';

describe('EstimateTakeoffStateService', () => {
  const contentProviderFactoryStub = <any>{};
  const licenseFacadeStub = <any>{
    get featureWBS$() {
      return EMPTY;
    }
  };
  const estimatesFacadeStub = <any>{
    get selectedEstimateRegion$() {
      return EMPTY;
    },
    get selectedEstimateIndustry$() {
      return EMPTY;
    },
    get currency$() {
      return EMPTY;
    },
  };
  const mepAuthenticateFacadeStub = <any>{};
  const contentViewTypeServiceStub = <any>{};
  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return EMPTY;
    },
    get nodesLoaded$() {
      return EMPTY;
    },
    getWbsReferenceData() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffStateService,
        {
          provide: ContentProviderFactory,
          useFactory: () => contentProviderFactoryStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: ContentViewTypeService,
          useFactory: () => contentViewTypeServiceStub,
        },
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
      ],
    })
  );

  it('should set regionIndustryReferenceTreeId$ with the object returned from getWbsReferenceData selector when featureWBS$ is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));

    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of('Electrical'));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedTreeId = 'testTree';
    const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(<any>{ treeId: expectedTreeId }));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.regionIndustryReferenceTreeId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedTreeId);
    expect(spyOnGetWbsReferenceData).toHaveBeenCalledTimes(1);
  });

  it('should not set regionIndustryReferenceTreeId$ with the object returned from getWbsReferenceData selector when featureWBS$ is false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(false));

    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of('Electrical'));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData');

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.regionIndustryReferenceTreeId$.subscribe((res) => result.push(res));

    expect(result.length).toEqual(0);
    expect(spyOnGetWbsReferenceData).not.toHaveBeenCalled();
  });

  it('should set customerForest$ with the customerForestId$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedCustomerForest = 'testForest';
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(expectedCustomerForest));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.customerForest$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedCustomerForest);
  });

  it('should set nodesLoaded$ with the nodesLoaded$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = true;
    spyOnProperty(wbsFacade, 'nodesLoaded$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.nodesLoaded$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });
});
