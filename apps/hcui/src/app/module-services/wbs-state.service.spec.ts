import { TestBed } from "@angular/core/testing";
import { WbsStateApiService } from "./wbs-state.service";
import { AuthFacade } from "@hcworkspace/persist";
import { EMPTY, of } from "rxjs";
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

describe('WbsStateService', () => {
  const authFacadeStub = <any>{
    token$: EMPTY
  };

  const appSettingsFacadeStub = <any>{
    region$: EMPTY,
    companyIndustry$: EMPTY,
    companySettings$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        WbsStateApiService,
        {
          provide: AuthFacade,
          useFactory: () => authFacadeStub
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => appSettingsFacadeStub
        }
      ]
    })
  );

  it('should return token$ from AuthFacade', () => {
    const authFacade: AuthFacade = TestBed.inject(AuthFacade);
    authFacade.token$ = of(<string>'testToken');

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.accessToken$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<string>'testToken');
  });

  it('should return region$ from ApplicationSettingsFacade', () => {
    const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.region$ = of('UK');

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.companyRegion$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual('UK');
  });

  it('should return companyIndustry$ from ApplicationSettingsFacade', () => {
    const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.companyIndustry$ = of(DiscriminatorIndustry.Electrical);

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.companyIndustry$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual('Electrical');
  });

  it('should return companySettings$ from ApplicationSettingsFacade', () => {
    const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.companySettings$ = of(<any>{});

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.companySettings$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<any>{});
  });
});
