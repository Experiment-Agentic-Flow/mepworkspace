import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';

describe('EstimateTakeoffStateService', () => {
  const contentProviderFactoryStub = <any>{};
  const licenseFacadeStub = <any>{
    get isUkLicenseFlag() {
      return false;
    },
    get isCHLicenseFlag() {
      return false;
    },
  };
  const appSettingsFacadeStub = <any>{
    get companySettings$() {
      return of(<any>{});
    },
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
  const estimateTakeoffFacadeStub = <any>{};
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
          provide: ApplicationSettingsFacade,
          useFactory: () => appSettingsFacadeStub,
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: EstimateTakeoffFacade,
          useFactory: () => estimateTakeoffFacadeStub,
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

  it('should set regionIndustryReferenceTreeId$ with the object returned from getWbsReferenceData selector', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue('UK');
    spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue('Electrical');

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedTreeId = 'testTree';
    spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(<any>{ treeId: expectedTreeId }));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.regionIndustryReferenceTreeId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedTreeId);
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
