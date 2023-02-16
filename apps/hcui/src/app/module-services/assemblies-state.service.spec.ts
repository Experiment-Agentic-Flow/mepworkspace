import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { AssembliesStateService } from './assemblies-state.service';

describe('AssembliesStateService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as CustomerFacade;

    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({});
      },
    } as ApplicationSettingsFacade;

    licenseFacade = MockService(LicenseFacade);
    spyOnAllFunctions(licenseFacade);
    licenseFacade.featureFlagData$ = EMPTY;
    licenseFacade.license$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        AssembliesStateService,
        { provide: AssembliesContentProviderFactory, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useValue: licenseFacade },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on CT_Access3DViewer feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(AssembliesStateService);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  [
    { featureFlag: true, feature: 'FEA-MEP-CRAFTTABLE', accessCraftTableEnabled: true },
    { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', accessCraftTableEnabled: false },
    { featureFlag: true, feature: 'FEA-MEP-OTHER', accessCraftTableEnabled: false },
    { featureFlag: false, feature: 'FEA-MEP-OTHER', accessCraftTableEnabled: false },
  ].forEach((testCase) => {
    describe('accessCraftTableEnabled', () => {
      it(`should provide value ${testCase.accessCraftTableEnabled} for accessCraftTable when feature flag is ${testCase.featureFlag} and feature is ${testCase.feature}`, (done) => {
        licenseFacade.featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);

        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        const subject = TestBed.inject(AssembliesStateService);
        subject.accessCraftTableEnabled$.subscribe((accessCraftTableEnabled) => {
          expect(accessCraftTableEnabled).toEqual(testCase.accessCraftTableEnabled);
          done();
        });
      });
    });
  });

});
