import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { hot } from 'jasmine-marbles';

describe('ApplicationSettingsDataAccessStateService', () => {
  const customerFacade = <any>{
    selectedCustomer$: of(),
  };
  const licenseFacade = <any>{
    featureFlagData$: of(),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should provide the customerName', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.customerName$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Account Name');
  });

  it('should provide an application identifier', () => {
    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.applicationId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(environment.applicationId);
  });

  describe('improveIndustrySelectionEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_ImproveIndustrySelection: value } });
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        expect(subject.improveIndustrySelectionEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        expect(subject.hvacIndustryEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
