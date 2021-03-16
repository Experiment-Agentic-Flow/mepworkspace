import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { CreateCustomItemHelper } from '../../../../common/helpers/estimates/takeoff/create-custom-item.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';
import { estimateUK, estimateSwissGerman, estimateUS } from '../../../../common/data-setup/estimates/create-estimate.data';
import { NameHandler } from '../../../../common/handlers/name-handler';
import { SwissCustomItem1, UKCustomItem1, USCustomItem1, placeHolderTexts, validationTexts, SwissAlphaNumericTexts } from '../../../../common/data-setup/estimates/takeoff/custom-item.data';
import { SummaryPage } from '../../../../page-models/estimates/summary/summary.page';
import { EstimateTakeoffPage } from '../../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { CreateAndAddTakeoffItemPage, CustomItemPageDataModel } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";

describe('Custom item in full screen takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
  const _headerPage = new HeaderPage();
  const _createCustomItemHelper = new CreateCustomItemHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.login.username, browser.params.login.password);
    } else {
      await new NavigationHelper().DirectlyTo(PagesResources.Customers);
    }
  });

  describe('Swiss Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = new NameHandler().generateUniqueName(estimateSwissGerman, 'CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
      await new EstimatesHelper().createNewEstimate(testEstimate);
    });

    it('verify redirection to /estimate-takeoff/search page for without drawings', async () => {
      await new DrawingsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(5000);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
    });

    it('verify redirection to /estimate-takeoff/custom-item page on clicking pencil icon', async () => {
      await new EstimateTakeoffPage().clickTakeoffCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await new EstimateTakeoffPage().createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await new EstimateTakeoffPage().customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify proper fields are displayed in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.isDisplayed()).toBeTruthy();
      /*expect(await new CreateAndAddTakeoffItemPage().priceInputBox.getText()).toEqual(placeHolderTexts.Price);
      expect(await new CreateAndAddTakeoffItemPage().priceLaborUnitPriceTabInputBox.getText()).toEqual(placeHolderTexts.PriceTabPricePerLaborUnit);
      expect(await new CreateAndAddTakeoffItemPage().laborInputBox.getText()).toEqual(placeHolderTexts.Labor);
      expect(await new CreateAndAddTakeoffItemPage().priceLaborUnitLaborTabInputBox.getText()).toEqual(placeHolderTexts.LaborTabPricePerLaborUnit);*/
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.ItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.CatalogNumber);
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Quantity);
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Manufacturer);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(validationTexts.QuantityWarningMessage);
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissAlphaNumericTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        SwissAlphaNumericTexts.CatalogNumber,
        SwissAlphaNumericTexts.ItemDescription,
        SwissAlphaNumericTexts.Manufacturer,
        SwissAlphaNumericTexts.Price,
        SwissAlphaNumericTexts.Labor,
        SwissAlphaNumericTexts.PriceTabPricePerLaborUnit
      ])
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(validationTexts.ItemDescriptionWarningMessage);
    });


    afterAll(async () => {
      await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    });
  });

 /* describe('UK Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
      await new EstimatesHelper().createNewEstimate(testEstimate);
    });

    it('verify redirection to /estimate-takeoff/search page for without drawings', async () => {
      await new DrawingsPage().ClickNextBeginTakeoffButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
    });

    it('verify redirection to /estimate-takeoff/custom-item page on clicking pencil icon', async () => {
      await new EstimateTakeoffPage().clickTakeoffCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await new EstimateTakeoffPage().createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await new EstimateTakeoffPage().customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify proper fields are displayed in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.ItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.CatalogNumber);
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Quantity);
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeOne);
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeTwo);
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeThree);
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.ItemType);
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Manufacturer);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(validationTexts.QuantityWarningMessage);
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(validationTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridUK.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        validationTexts.ItemType,
        validationTexts.CatalogNumber,
        validationTexts.ItemDescription,
        validationTexts.SizeOne + 'x' + validationTexts.SizeTwo + 'x' + validationTexts.SizeThree,
        validationTexts.Manufacturer,
        validationTexts.Quantity,
        validationTexts.Price,
        validationTexts.Labor,
        validationTexts.PriceTabPricePerLaborUnit,
        validationTexts.TotalPrice,
        validationTexts.TotalLabor
      ])
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(validationTexts.ItemDescriptionWarningMessage);
    });

    afterAll(async () => {
      await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    });
  });

  describe('US Electrical Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
      await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
      await new EstimatesHelper().createNewEstimate(testEstimate);
    });

    it('verify redirection to /estimate-takeoff/search page for without drawings', async () => {
      await new DrawingsPage().ClickNextBeginTakeoffButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
    });

    it('verify redirection to /estimate-takeoff/custom-item page on clicking pencil icon', async () => {
      await new EstimateTakeoffPage().clickTakeoffCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await new EstimateTakeoffPage().createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await new EstimateTakeoffPage().customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify proper fields are displayed in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.ItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.CatalogNumber);
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Quantity);
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeOne);
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeTwo);
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.SizeThree);
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.ItemType);
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(placeHolderTexts.Manufacturer);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(validationTexts.QuantityWarningMessage);
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(validationTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridUSElectrical.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        validationTexts.ItemType,
        validationTexts.CatalogNumber,
        validationTexts.ItemDescription,
        validationTexts.SizeOne + 'x' + validationTexts.SizeTwo + 'x' + validationTexts.SizeThree,
        validationTexts.Manufacturer,
        validationTexts.Quantity,
        validationTexts.Price,
        validationTexts.Labor,
        validationTexts.PriceTabPricePerLaborUnit,
        validationTexts.TotalPrice,
        validationTexts.TotalLabor
      ])
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(validationTexts.ItemDescriptionWarningMessage);
    });

    afterAll(async () => {
      await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    });
  });  */



});





  // Rich
/* describe('Create custom item in full screen takeoff for United States companies', () => {
  it('should create custom item in full screen takeoff for US Mechanical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.UnitedStatesCompanyMechanical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USMF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USMF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USMF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USMF_ProjectTotal);
  });

  it('should create custom item in full screen takeoff for US Electrical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.UnitedStatesCompanyElectrical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USEF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USEF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USEF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USEF_ProjectTotal);
  });
});

describe('Create custom item in full screen takeoff for Canada companies', () => {
  it('should create custom item in full screen takeoff for Canada Mechanical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.CanadaCompanyMechanical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAMF_ProjectTotal);
  });

  it('should create custom item in full screen takeoff for Canada Electrical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.CanadaCompanyElectrical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAEF_ProjectTotal);
  });
});

describe('Create custom item in full screen takeoff for United Kingdom companies', () => {
  it('should create custom item in full screen takeoff for UK Mechanical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.UnitedKingdomCompanyMechanical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKMF_ProjectTotal);
  });

  it('should create custom item in full screen takeoff for UK Electrical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.UnitedKingdomCompanyElectrical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKEF_ProjectTotal);
  });
});

describe('Create custom item in full screen takeoff for Switzerland companies', () => {
  it('should create custom item in full screen takeoff for Switzerland Mechanical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.SwitzerlandCompanyMechanical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWMF_ProjectTotal);
  });

  it('should create custom item in full screen takeoff for Switzerland Electrical company', async () => {
    await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
    await browser.sleep(1000);
    await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
      CompanySettingsResources.SwitzerlandCompanyElectrical,
      _estimate
    );
    await browser.sleep(1000);
    await browser.takeScreenshot().then(png => {
      _screenshotHandler.writeScreenShot(png);
    });

    // Total Hours
    expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalHours);
    // Total Labor Cost
    expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalLaborCost);
    // Total Labor Hours
    expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalLaborHours);
    // Project Total
    expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWEF_ProjectTotal);
  });
});
});*/
