import { TestBed } from '@angular/core/testing';
import { WbsStateApiService } from './wbs-state.service';
import { EMPTY, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

describe('WbsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    token$: EMPTY
  };

  const appSettingsFacadeStub = <any>{
    companySettings$: EMPTY
  };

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
        }
      ]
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
});
