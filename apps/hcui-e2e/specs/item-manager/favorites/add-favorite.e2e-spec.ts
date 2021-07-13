import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { FavoritesListsHelper } from '../../../common/helpers/item-manager/favorites-lists.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as GraphicalTakeoffResources from '../../../common/resources/estimates/estimate-takeoff/graphical-takeoff.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { FavoritesListPage } from '../../../page-models/item-manager/favorites-lists/favorite-list.page';

describe('Add Favorite list', () => {
  const _customerHelper = new CustomerHelper();
  const _favoritesListsHelper = new FavoritesListsHelper();
  const _favoritesListPage = new FavoritesListPage();
  const _headerPage = new HeaderPage();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _favoritesListsHelper.DeleteFavoritesList();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Add favorite list for United States companies', () => {
    it('should add favorite list for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.USMech,
        CompanySettingsResources.USMech,
        BranchWiringResources.TradeService,
        'DI C115 Pipe Class 125 FLGxMJ'
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('DI C115 Pipe Class 125 FLGxMJ');
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('Pipe');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('US Pipe');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(BranchWiringResources.TradeService);
    });

    it('should add favorite list for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.USElec,
        CompanySettingsResources.USElec,
        BranchWiringResources.TradeService,
        BranchWiringResources.Part2IH7S21
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe('2IH7S2-1');
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('2" D x 1/2"');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('Device Boxes');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('ABB Red-Dot');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(BranchWiringResources.TradeService);
    });
  });

  describe('Add favorite list for Canada companies', () => {
    it('should add favorite list for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.CAMech,
        CompanySettingsResources.CAMech,
        BranchWiringResources.TradeService,
        'DI C115 Pipe Class 125 FLGxMJ'
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('DI C115 Pipe Class 125 FLGxMJ');
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('Pipe');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('US Pipe');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(BranchWiringResources.TradeService);
    });

    it('should add favorite list for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.CAElec,
        CompanySettingsResources.CAElec,
        BranchWiringResources.TradeService,
        BranchWiringResources.Part2IH7S21
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe('2IH7S2-1');
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('2" D x 1/2"');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('Device Boxes');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('ABB Red-Dot');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(BranchWiringResources.TradeService);
    });
  });

  describe('Add favorite list for United Kingdom companies', () => {
    it('should add favorite list for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.UKMech,
        CompanySettingsResources.UKMech,
        GraphicalTakeoffResources.Luckins,
        GraphicalTakeoffResources.UKCountBasedSearchItem
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe(GraphicalTakeoffResources.UKCountBasedSearchItem);
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('10mm');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('Polypipe Building Products Ltd.');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(GraphicalTakeoffResources.Luckins);
    });

    it('should add favorite list for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _favoritesListsHelper.DeleteFavoritesList();
      await _favoritesListsHelper.CreateFavoriteList(
        'favorite list test ' + CompanySettingsResources.UKElec,
        CompanySettingsResources.UKElec,
        GraphicalTakeoffResources.Luckins,
        GraphicalTakeoffResources.UKCountBasedSearchItem
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe(GraphicalTakeoffResources.UKCountBasedSearchItem);
      expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('10mm');
      expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('');
      expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe('Polypipe Building Products Ltd.');
      expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(GraphicalTakeoffResources.Luckins);
    });
  });

  // xdescribe('Add favorite list for Switzerland companies', () => {
  //   xit('should add favorite list for Switzerland Mechanical company', async () => {
  //     await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
  //     await _favoritesListsHelper.DeleteFavoritesList();
  //     await _favoritesListsHelper.CreateFavoriteList(
  //       'favorite list test ' + CompanySettingsResources.CHMech,
  //       CompanySettingsResources.CHMech,
  //       GraphicalTakeoffResources.IGH,
  //       GraphicalTakeoffResources.CHSearchItem
  //     );

  //     await browser.takeScreenshot().then((png) => {
  //       _screenshotHandler.writeScreenShot(png);
  //     });

  //     expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe(GraphicalTakeoffResources.CHSearchItem);
  //     expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
  //     expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('');
  //     expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('');
  //     expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe(
  //       'Debrunner Acifer AG - Befestigung / Werkzeuge'
  //     );
  //     expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(GraphicalTakeoffResources.IGH);
  //   });

  //   xit('should add favorite list for Switzerland Electrical company', async () => {
  //     await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
  //     await _favoritesListsHelper.DeleteFavoritesList();
  //     await _favoritesListsHelper.CreateFavoriteList(
  //       'favorite list test ' + CompanySettingsResources.CHElec,
  //       CompanySettingsResources.CHElec,
  //       GraphicalTakeoffResources.IGH,
  //       GraphicalTakeoffResources.CHSearchItem
  //     );

  //     await browser.takeScreenshot().then((png) => {
  //       _screenshotHandler.writeScreenShot(png);
  //     });

  //     expect(await _favoritesListPage.GetCatalogNumberDisplayedText()).toBe(GraphicalTakeoffResources.CHSearchItem);
  //     expect(await _favoritesListPage.GetItemDescriptionDisplayedText()).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
  //     expect(await _favoritesListPage.GetSizeDisplayedText()).toBe('');
  //     expect(await _favoritesListPage.GetItemTypeDisplayedText()).toBe('');
  //     expect(await _favoritesListPage.GetManufacturerDisplayedText()).toBe(
  //       'Debrunner Acifer AG - Befestigung / Werkzeuge'
  //     );
  //     expect(await _favoritesListPage.GetItemSourceDisplayedText()).toBe(GraphicalTakeoffResources.IGH);
  //   });
  // });
});
