import { TestBed, fakeAsync } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { MyContentMenuService } from './my-content-menu.service';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

describe('MyContentMenuService', () => {
  beforeEach(() => {
    const menuDefinitionStub = MockService(MenuDefinition, {
      assemblies: () => {
        return {
          id: 'menuAssemblies',
        } as Menu;
      },
      favorites: () => {
        return {
          id: 'menuFavorites',
        } as Menu;
      },
      itemLibrary: () => {
        return {
          id: 'menuItemLibrary',
        } as Menu;
      },
      newFavorites: () => {
        return {
          id: 'menuNewFavorites',
        } as Menu;
      },
      newItemLibrary: () => {
        return {
          id: 'menuNewItemLibrary',
        } as Menu;
      },
      companyWBS: () => {
        return {
          id: 'menuCompanyWBS',
        } as Menu;
      },
      myContent: () => {
        return {
          id: 'menuMycontent',
          items: [
            { id: menuDefinitionStub.itemLibrary().id },
            { id: menuDefinitionStub.favorites().id },
            { id: menuDefinitionStub.assemblies().id },
            { id: menuDefinitionStub.companyWBS().id },
          ],
        } as Menu;
      },
    });

    const licenseFacadeStub = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
      license$: EMPTY,
    });

    const appSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      region$: EMPTY,
      applicationSettings$: of(<any>{ region: null }),
    });

    const regionsIndustriesHelperStub = MockService(RegionsIndustriesHelper);
    spyOnAllFunctions(regionsIndustriesHelperStub);

    TestBed.configureTestingModule({
      providers: [
        MyContentMenuService,
        { provide: MenuDefinition, useFactory: () => menuDefinitionStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: RegionsIndustriesHelper, useFactory: () => regionsIndustriesHelperStub },
      ],
    });
  });

  describe('Access CraftTable', () => {
    [
      {
        feature: 'FEA-MEP-CRAFTTABLE',
        checkRegionWithIndustries: false,
      },
      { feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: true },
    ].forEach((testCase) =>
      it(`should NOT contain the assemblies sub-menu in myContentManagement when
        feature is ${testCase.feature} and
        checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, fakeAsync(() => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

        const expectedResult = {
          id: 'menuMycontent',
          items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }],
        } as Menu;

        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
          testCase.checkRegionWithIndustries
        );

        const subject = TestBed.inject(MyContentMenuService);
        subject.myContentManagement$.subscribe((result) => {
          expect(result).toEqual(expectedResult);
        });
      }))
    );

    it('should contain the assemblies sub-menu in myContentManagement when feature is FEA-MEP-CRAFTTABLE and checkIfSelectedRegionAndIndustriesAreSupported is true', fakeAsync(() => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;
      licenseFacade.license$ = of(trimbleLicense);

      (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
      });
    }));
  });

  describe('Favorite List New UX', () => {
    it('should contain the old favorite sub-menu in myContentManagement when TruEst_DEV_FavouritesNewUX feature flag is false', (done) => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.featureFlagData$ = of({
        TruEst_DEV_FavouritesNewUX: false,
      } as FeatureToggleData);
      licenseFacade.license$ = of(trimbleLicense);

      (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
        done();
      });
    });

    it('should contain the new favorite sub-menu in myContentManagement when TruEst_DEV_FavouritesNewUX feature flag is true', (done) => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuNewFavorites' }, { id: 'menuAssemblies' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.featureFlagData$ = of({
        TruEst_DEV_FavouritesNewUX: true,
      } as FeatureToggleData);
      licenseFacade.license$ = of(trimbleLicense);

      (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
        done();
      });
    });
  });

  describe('New Item Library', () => {
    it('should contain the new item library sub-menu in myContentManagement when TruEst_ItemLibraryNew feature flag is true', (done) => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuNewItemLibrary' }, { id: 'menuNewFavorites' }, { id: 'menuAssemblies' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.featureFlagData$ = of({
        TruEst_DEV_FavouritesNewUX: true,
        TruEst_ItemLibraryNew: true,
      } as FeatureToggleData);
      licenseFacade.license$ = of(trimbleLicense);

      (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
        done();
      });
    });
  });

  describe('Access Company WBS', () => {
    it('should contain the company wbs sub-menu when TruEst_DEV_NewCompanyWBSPage feature flag is true', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }, { id: 'menuCompanyWBS' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.featureFlagData$ = of({
        TruEst_DEV_NewCompanyWBSPage: true,
      } as FeatureToggleData);
      licenseFacade.license$ = of(trimbleLicense);

     (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      let result: Menu;
      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((res) => {
        result = res;
      });
      expect(result).toEqual(expectedResult);
    });

    it('should not contain the company wbs sub-menu when TruEst_DEV_NewCompanyWBSPage feature flag is false', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.featureFlagData$ = of({
        TruEst_DEV_NewCompanyWBSPage: false,
      } as FeatureToggleData);
      licenseFacade.license$ = of(trimbleLicense);

      (regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

      let result: Menu;
      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((res) => {
        result = res;
      });
      expect(result).toEqual(expectedResult);
    });
  });
});
