import { TestBed, fakeAsync } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { MyContentMenuService } from './my-content-menu.service';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Menu } from '@hcworkspace/shared/application/navigation/model';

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
      license$: EMPTY,
    });

    const appSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      region$: EMPTY,
      applicationSettings$: of(<any>{ region: null }),
    });

    TestBed.configureTestingModule({
      providers: [
        MyContentMenuService,
        { provide: MenuDefinition, useFactory: () => menuDefinitionStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
      ],
    });
  });

  describe('Access CraftTable', () => {
    [
      { feature: 'FEA-MEP-OTHER' },
    ].forEach((testCase) =>
      it(`should NOT contain the assemblies sub-menu in myContentManagement when
        feature is ${testCase.feature}`, fakeAsync(() => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const expectedResult = {
          id: 'menuMycontent',
          items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuCompanyWBS' }],
        } as Menu;

        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        const subject = TestBed.inject(MyContentMenuService);
        subject.myContentManagement$.subscribe((result) => {
          expect(result).toEqual(expectedResult);
        });
      }))
    );

    it('should contain the assemblies sub-menu in myContentManagement when feature is FEA-MEP-CRAFTTABLE', fakeAsync(() => {
      const licenseFacade = TestBed.inject(LicenseFacade);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }, { id: 'menuCompanyWBS' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;
      licenseFacade.license$ = of(trimbleLicense);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
      });
    }));
  });

  describe('Item Library', () => {
    it('should contain the item library sub-menu in myContentManagement', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }, { id: 'menuCompanyWBS' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;
      licenseFacade.license$ = of(trimbleLicense);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
      });
    });
  });

  describe('Access Company WBS', () => {
    it('should contain the company wbs sub-menu', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);

      const expectedResult = {
        id: 'menuMycontent',
        items: [{ id: 'menuItemLibrary' }, { id: 'menuFavorites' }, { id: 'menuAssemblies' }, { id: 'menuCompanyWBS' }],
      } as Menu;

      const trimbleLicense = {
        features: ['FEA-MEP-CRAFTTABLE'],
      } as TrimbleLicense;

      licenseFacade.license$ = of(trimbleLicense);

      const subject = TestBed.inject(MyContentMenuService);
      subject.myContentManagement$.subscribe((result) => {
        expect(result).toEqual(expectedResult);
      });
    });
  });
});
