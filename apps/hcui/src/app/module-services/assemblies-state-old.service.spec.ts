import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { AssembliesContentProviderFactoryOld } from '../services/factories/assemblies-content-provider.factory';
import { AssembliesStateServiceOld } from './assemblies-state.service';

describe('AssembliesStateServiceOld', () => {
  let licenseFacade: LicenseFacade;
  let regionsIndustriesHelper: RegionsIndustriesHelper;

  beforeEach(() => {
    regionsIndustriesHelper = MockService(RegionsIndustriesHelper);
    spyOnAllFunctions(regionsIndustriesHelper);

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
        AssembliesStateServiceOld,
        { provide: AssembliesContentProviderFactoryOld, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: RegionsIndustriesHelper, useValue: regionsIndustriesHelper },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesStateServiceOld);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(AssembliesStateServiceOld);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(AssembliesStateServiceOld);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should always be false - to be removed at a later date', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(AssembliesStateServiceOld);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: false }));
      })
    );
  });

  [
    {
      feature: 'FEA-MEP-CRAFTTABLE',
      checkRegionWithIndustries: true,
      accessCraftTableEnabled: true,
    },
    {
      feature: 'FEA-MEP-CRAFTTABLE',
      checkRegionWithIndustries: false,
      accessCraftTableEnabled: false,
    },
    { feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: true, accessCraftTableEnabled: false },
    { feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: false, accessCraftTableEnabled: false },
  ].forEach((testCase) => {
    describe('accessCraftTableEnabled', () => {
      it(`should provide value ${testCase.accessCraftTableEnabled} for accessCraftTable when
          feature is ${testCase.feature} and
          checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, (done) => {
        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);
        (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
          testCase.checkRegionWithIndustries
        );

        const subject = TestBed.inject(AssembliesStateServiceOld);
        subject.accessCraftTableEnabled$.subscribe((accessCraftTableEnabled) => {
          expect(accessCraftTableEnabled).toEqual(testCase.accessCraftTableEnabled);
          done();
        });
      });
    });
  });

  [
    { checkRegionWithIndustries: true, isAssembliesTakeoffEnabled: true },
    { checkRegionWithIndustries: false, isAssembliesTakeoffEnabled: false },
  ].forEach((testCase) => {
    describe('isAssembliesTakeoffEnabled', () => {
      it(`should provide value ${testCase.isAssembliesTakeoffEnabled}
          checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, (done) => {

        (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
          testCase.checkRegionWithIndustries
        );

        const subject = TestBed.inject(AssembliesStateServiceOld);
        subject.isAssembliesTakeoffEnabled$.subscribe((isAssembliesTakeoffEnabled) => {
          expect(isAssembliesTakeoffEnabled).toEqual(testCase.isAssembliesTakeoffEnabled);
          done();
        });
      });
    });
  });
});
