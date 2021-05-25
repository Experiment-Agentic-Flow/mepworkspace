import { TestBed } from '@angular/core/testing';
import { ContractsStateService } from './contracts-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('ContractsStateService', () => {
  beforeEach(() => {
    const appSettingsFacade = MockService(ApplicationSettingsFacade, {
      region$: of(),
      companyIndustry$: of(),
    });

    TestBed.configureTestingModule({
      providers: [ContractsStateService, { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContractsStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide the region from application settings', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.region$ = of(<any>'region');

    const subject = TestBed.inject(ContractsStateService);

    const results = [];
    subject.region$.subscribe((res) => results.push(res));

    expect(results[0]).toEqual('region');
  });

  it('should provide the industry from application settings', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);

    appSettingsFacade.companyIndustry$ = of(<any>'industry');

    const subject = TestBed.inject(ContractsStateService);

    const results = [];
    subject.industry$.subscribe((res) => results.push(res));

    expect(results[0]).toEqual('industry');
  });
});
