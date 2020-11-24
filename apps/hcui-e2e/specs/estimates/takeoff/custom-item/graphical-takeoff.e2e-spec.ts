import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../../common/helpers/item-manager/modal.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { SystemsPage } from '../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { CustomItemPage } from '../../../../page-models/item-manager/item-library/custom-item.page';
import { ItemManagerPage } from '../../../../page-models/item-manager/item-manager.page';
import { SystemsHelper } from '../../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import { DrawingsHelper } from '../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import * as DrawingsResources from '../../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import { GraphicalTakeoffHelper } from '../../../../common/helpers/estimates/takeoff/graphical-takeoff/graphical-takeoff.helper';
import * as PotableWaterColdResources from '../../../../common/resources/estimates/estimate-setup/systems/potable-water-cold.resources.json';
import * as CoordinatesResources from '../../../../common/resources/estimates/estimate-setup/drawings/coordinates.resources.json';
import { TicksheetPage } from '../../../../page-models/estimates/takeoff/ticksheet.page';
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';
import { GraphicalTakeoffPage } from '../../../../page-models/estimates/takeoff/graphical-takeoff.page';
import * as SanitaryVentResources from '../../../../common/resources/estimates/estimate-setup/systems/sanitary-vent.resources.json';

describe('Custom item in graphical takeoff', () => {
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _itemManagerPage = new ItemManagerPage();
  const _modalHelper = new ModalHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();
  const _estimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    await _itemManagerPage.ClickFirstItemListDisplayed();
    await _itemManagerPage.ClickDeleteButton();
    await browser.sleep(1000);
    await _itemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(1000);

    await _itemManagerPage.ClickFirstFolderDisplayed();
    await _itemManagerPage.ClickDeleteButton();
    await browser.sleep(1000);
    await _itemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(1000);

    await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);

    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item in graphical takeoff for United States companies', () => {
    fit('should create custom item in graphical takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextSystemsButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickAddNewSystemButton();
      await browser.sleep(5000);
      const countOfAllSystemsFound = await new SystemsPage().ReturnCountOfAllSystems();
      await browser.sleep(5000);
      await new SystemsPage().ClickSpecificSystem(SystemsResources.SanitaryVent);      
      await browser.sleep(5000);
      await new SystemsPage().ClickCreateNewSystemButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickAddThisSystemButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale); 
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickItemInSelectItemDropdown(SanitaryVentResources.CopperDwvTypeL5050Solder);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription1);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });

    it('should create custom item in graphical takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });
  });

  describe('Create custom item in graphical takeoff for Canada companies', () => {
    it('should create custom item in graphical takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CanadaCompanyMechanical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CanadaCompanyMechanical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextSystemsButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickAddNewSystemButton();
      await browser.sleep(5000);
      const countOfAllSystemsFound = await new SystemsPage().ReturnCountOfAllSystems();
      await browser.sleep(5000);
      await new SystemsPage().ClickSpecificSystem(SystemsResources.SanitaryVent);      
      await browser.sleep(5000);
      await new SystemsPage().ClickCreateNewSystemButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickAddThisSystemButton();
      await browser.sleep(5000);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickItemInSelectItemDropdown(SanitaryVentResources.CopperDwvTypeL5050Solder);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription1);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });

    it('should create custom item in graphical takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CanadaCompanyElectrical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CanadaCompanyElectrical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });
  });

  describe('Create custom item in graphical takeoff for United Kingdom companies', () => {
    it('should create custom item in graphical takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate, CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.MetricScale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });

    it('should create custom item in graphical takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate, CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.MetricScale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });
  });

  describe('Create custom item in graphical takeoff for Switzerland companies', () => {
    it('should create custom item in graphical takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate, CompanySettingsResources.SwitzerlandCompanyMechanical);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.MetricScale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });

    it('should create custom item in graphical takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await browser.sleep(1000);
      await _headerPage.ClickUserSettings();
      await _headerPage.ClickItemManagerLink();
      await browser.sleep(1000);
      await _itemManagerHelper.DisplayAddNewFolderModal();
      await _modalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
      await _itemManagerPage.ClickFirstFolderDisplayed();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial1,
        CustomItemListsResources.CustomItemType1,
        CustomItemListsResources.CustomManufacturer1,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _customItemPage.ClickItemLibraryBreadcrumb();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        CustomItemListsResources.CustomItemDescription2,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.CustomMaterial2,
        CustomItemListsResources.CustomItemType2,
        CustomItemListsResources.CustomManufacturer2,
        CustomItemListsResources.LengthBased
      );
      await browser.sleep(2000);

      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      const estimate = new Estimate(_estimate);
      await new EstimatesHelper().CreateFirstEstimate(estimate, CompanySettingsResources.SwitzerlandCompanyElectrical);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await new GraphicalTakeoffHelper().SelectScaleAndClickStartTakeoff(PotableWaterColdResources.MetricScale);
      await browser.sleep(5000);
      await new GraphicalTakeoffPage().ClickSearchAndCreateItemLink();
      await browser.sleep(5000);
      await new SearchPage().ClickContentSourcesDropdownArrow();
      await new SearchPage().ClickItemLibraryContent();
      await new SearchPage().EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription2);
      await browser.sleep(5000);
      await new SearchPage().ClickSearchButton();
      await browser.sleep(5000);
      await new SearchPage().ClickFirstItemReturnedFromSearch();
      await browser.sleep(5000);
      await new SearchPage().ClickTakeoffItemButton();
      // await browser.sleep(3000);
      // await new TicksheetPage().EnterValueInQuantity('10');
      // await browser.sleep(3000);
      // await new TicksheetPage().ClickDoneButton();
      // await new TicksheetPage().ClickNextSummaryButton();
      // await browser.sleep(1000);
      // await new TicksheetPage().ClickNextCloseoutButton();
   
      await browser.sleep(10000);

      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect('foo').toBe('bar');
    });
  });
});
