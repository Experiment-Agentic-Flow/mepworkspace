import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      applicationSettings$: of(<any>{ region: 'region', industry: 'industry' }),
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    expect(subject).toBeTruthy();
  }); 
});
