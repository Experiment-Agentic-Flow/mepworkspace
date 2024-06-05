import { TestBed } from '@angular/core/testing';
import { WbsStateApiService } from './wbs-state.service';
import { EMPTY, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('WbsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    token$: EMPTY,
  };

  const appSettingsFacadeStub = <any>{
    applicationSettings$: EMPTY,
  };

  const estimatesFacadeStub = <any>{
    selectedEstimateIndustry$: EMPTY,
    selectedEstimateRegion$: EMPTY,
    estimateWbsTreeList$: EMPTY,
  };

  const licenseFacadeStub = <any>{
    get featureProFixedWBS$() {
      return of(false);
    },
    get featureHvacIndustry$() {
      return of(false);
    },
    get featureNewCompanyWBSPage$() {
      return of(false);
    },
    get featureEstimateLevelWBS$() {
      return of(false);
    }
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        WbsStateApiService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => appSettingsFacadeStub,
        },
        {
          provide: HcuiEstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    })
  );

  it('should return token$ from AuthFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(<string>'testToken');

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.accessToken$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<string>'testToken');
  });

  it('should return applicationSettings$ from ApplicationSettingsFacade', () => {
    const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.applicationSettings$ = of(<any>{});

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.companySettings$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<any>{});
  });

  it('should return selectedEstimateIndustry$ from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const industry = DiscriminatorIndustry.Electrical;
    estimatesFacade.selectedEstimateIndustry$ = of(industry);
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.estimateIndustry$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(industry);
  });

  it('should return selectedEstimateRegion$ from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const region = 'UK';
    estimatesFacade.selectedEstimateRegion$ = of(region);
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.estimateRegion$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(region);
  });

  it('should return featureProFixedWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(false));
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.featureProFixedWBS$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
  });

  it('should return featureHvacIndustry$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureHvacIndustry$').and.returnValue(of(false));
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.featureHvacIndustry$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
  });

  it('should return wbsTreeList$ from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.wbsTreeList$ = of(<any>{});

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.estimateWbsTreeList$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<any>{});
  });

  it('should return featureNewCompanyWBSPage$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewCompanyWBSPage$').and.returnValue(of(false));
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.featureNewCompanyWBSPage$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
  });

  it('should return featureEstimateLevelWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureEstimateLevelWBS$').and.returnValue(of(true));
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.featureEstimateLevelWBS$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
