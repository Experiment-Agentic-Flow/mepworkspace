import { TestBed } from '@angular/core/testing';
import { WbsStateApiService } from './wbs-state.service';
import { EMPTY, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { MockService } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('WbsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    token$: EMPTY
  };

  const appSettingsFacadeStub = <any>{
    companySettings$: EMPTY
  };

  const estimatesFacadeStub = <any>{
    selectedEstimateIndustry$: EMPTY,
    selectedEstimateRegion$: EMPTY
  };

  const licenseFacadeStub = MockService(LicenseFacade, {
    get featureWBS$() {
      return of(true);
    },
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        WbsStateApiService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => appSettingsFacadeStub
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub
        },
      ],
    })
  );

  it('should return token$ from AuthFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(<string>'testToken');

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.accessToken$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<string>'testToken');
  });

  it('should return companySettings$ from ApplicationSettingsFacade', () => {
    const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.companySettings$ = of(<any>{});

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.companySettings$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<any>{});
  });

  it('should return selectedEstimateIndustry$ from EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const industry = DiscriminatorIndustry.Electrical;
    estimatesFacade.selectedEstimateIndustry$ = of(industry);
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.estimateIndustry$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(industry);
  });

  it('should return selectedEstimateRegion$ from EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const region = 'UK';
    estimatesFacade.selectedEstimateRegion$ = of(region);
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.estimateRegion$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(region);
  });

  it('should return featureWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));
    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.isWbsFeatureEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
