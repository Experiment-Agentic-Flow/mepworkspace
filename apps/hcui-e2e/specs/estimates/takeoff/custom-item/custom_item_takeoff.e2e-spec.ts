import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { CreateCustomItemHelper } from '../../../../common/helpers/estimates/takeoff/create-custom-item.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import {
  estimateUK,
  estimateSwissGerman,
  estimateUS,
} from '../../../../common/data-setup/estimates/create-estimate.data';
import { NameHandler } from '../../../../common/handlers/name-handler';
import {
  SwissCustomItem1,
  UKCustomItem1,
  USCustomItem1,
  placeHolderTexts,
  validationTexts,
  SwissAlphaNumericTexts,
  UKAlphaNumericTexts,
  USAlphaNumericTexts,
} from '../../../../common/data-setup/estimates/takeoff/custom-item.data';
import { SummaryPage } from '../../../../page-models/estimates/summary/summary.page';
import { EstimateTakeoffPage } from '../../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { CreateAndAddTakeoffItemPage } from '../../../../page-models/estimates/takeoff/create-add-takeoff-item.page';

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
      await new EstimateTakeoffPage().clickCustomItemButton();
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
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissAlphaNumericTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridSwiss.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        SwissAlphaNumericTexts.CatalogNumber,
        SwissAlphaNumericTexts.ItemDescription,
        SwissAlphaNumericTexts.Manufacturer,
        SwissAlphaNumericTexts.Price,
        SwissAlphaNumericTexts.Labor,
        SwissAlphaNumericTexts.PriceTabPricePerLaborUnit,
      ]);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
      await browser.sleep(3000);
      const cellValuesForCustomItemRow = await new EstimateTakeoffPage().gridSwiss.getAllCellValuesForRow(0);
      expect(cellValuesForCustomItemRow).toEqual([
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.Manufacturer,
        SwissCustomItem1.Price,
        SwissCustomItem1.Labor,
        SwissCustomItem1.PriceTabPricePerLaborUnit,
      ]);
      await new EstimateTakeoffPage().clickAuditTrailButton();
      await browser.sleep(3000);
      const cellValuesForAuditTrailRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.Quantity,
        SwissCustomItem1.Price,
        SwissCustomItem1.DiscountMultiplier,
        SwissCustomItem1.NetPrice,
        SwissCustomItem1.Labor,
        SwissCustomItem1.PriceLaborUnit,
        SwissCustomItem1.TotalPrice,
        SwissCustomItem1.TotalLabor,
      ]);
    });

    it('verify entered input value is not retained when navigated to Audit Trail and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickAuditTrailButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickSearchButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
    });

    afterAll(async () => {
      await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    });
  });

  /*describe('UK Company - Full screen takeoff - Custom Item page Tests', () => {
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
      await new EstimateTakeoffPage().clickCustomItemButton();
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
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeOne
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeTwo
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeThree
      );
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemType
      );
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKAlphaNumericTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridUK.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        UKAlphaNumericTexts.ItemDescription,
        UKAlphaNumericTexts.CatalogNumber,
        UKAlphaNumericTexts.SizeOne + 'x' + UKAlphaNumericTexts.SizeTwo + 'x' + UKAlphaNumericTexts.SizeThree,
        UKAlphaNumericTexts.ItemType,
        UKAlphaNumericTexts.Manufacturer,
        UKAlphaNumericTexts.Price,
        UKAlphaNumericTexts.Labor,
        UKAlphaNumericTexts.PriceTabPricePerLaborUnit,
      ]);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
      const cellValuesForCustomItemRow = await new EstimateTakeoffPage().gridUK.getAllCellValuesForRow(0);
      expect(cellValuesForCustomItemRow).toEqual([
        UKCustomItem1.ItemDescription,
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.SizeOne + 'x' + UKCustomItem1.SizeTwo + 'x' + UKCustomItem1.SizeThree,
        UKCustomItem1.ItemType,
        UKCustomItem1.Manufacturer,
        UKCustomItem1.Price,
        UKCustomItem1.Labor,
        UKCustomItem1.PriceTabPricePerLaborUnit,
      ]);
      await new EstimateTakeoffPage().clickAuditTrailButton();
      const cellValuesForAuditTrailRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(0);
      expect(cellValuesForAuditTrailRow).toEqual([
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.ItemDescription,
        UKCustomItem1.Quantity,
        UKCustomItem1.Price,
        UKCustomItem1.DiscountMultiplier,
        UKCustomItem1.NetPrice,
        UKCustomItem1.Labor,
        UKCustomItem1.PriceLaborUnit,
        UKCustomItem1.TotalPrice,
        UKCustomItem1.TotalLabor,
      ]);
    });

    it('verify entered input value is not retained when navigated to Audit Trail and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickAuditTrailButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickSearchButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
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
      await new EstimateTakeoffPage().clickCustomItemButton();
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
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.isDisplayed()).toBeTruthy();
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeOneInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeOne
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeTwoInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeTwo
      );
      expect(await new CreateAndAddTakeoffItemPage().sizeThreeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeThree
      );
      expect(await new CreateAndAddTakeoffItemPage().itemTypeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemType
      );
      expect(await new CreateAndAddTakeoffItemPage().manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await new CreateAndAddTakeoffItemPage().priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await new CreateAndAddTakeoffItemPage().laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.invalidQuantity);
      expect(await new CreateAndAddTakeoffItemPage().getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await new CreateAndAddTakeoffItemPage().clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page is in disabled state when Quantity is not entered', async () => {
      await new CreateAndAddTakeoffItemPage().enterItemDescription(validationTexts.TestItemDescription);
      expect(await new CreateAndAddTakeoffItemPage().createAndCommitButton.isEnabled()).toBeFalsy();
      await new CreateAndAddTakeoffItemPage().clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page', async () => {
      await new CreateAndAddTakeoffItemPage().enterQuantity(validationTexts.TestQuantity);
      await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButtonForValidation();
      expect(await new CreateAndAddTakeoffItemPage().getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item slider panel in /estimate-takeoff/custom-item page accepts alphanumeric values', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(USAlphaNumericTexts);
      const cellValuesForRow = await new EstimateTakeoffPage().gridUSElectrical.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        USAlphaNumericTexts.ItemDescription,
        USAlphaNumericTexts.CatalogNumber,
        USAlphaNumericTexts.SizeOne + 'x' + USAlphaNumericTexts.SizeTwo + 'x' + USAlphaNumericTexts.SizeThree,
        USAlphaNumericTexts.ItemType,
        USAlphaNumericTexts.Manufacturer,
        USAlphaNumericTexts.Price,
        USAlphaNumericTexts.Labor,
        USAlphaNumericTexts.PriceTabPricePerLaborUnit,
      ]);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
      const cellValuesForCustomItemRow = await new EstimateTakeoffPage().gridUSElectrical.getAllCellValuesForRow(0);
      expect(cellValuesForCustomItemRow).toEqual([
        USCustomItem1.ItemDescription,
        USCustomItem1.CatalogNumber,
        USCustomItem1.SizeOne + 'x' + USCustomItem1.SizeTwo + 'x' + USCustomItem1.SizeThree,
        USCustomItem1.ItemType,
        USCustomItem1.Manufacturer,
        USCustomItem1.Price,
        USCustomItem1.Labor,
        USCustomItem1.PriceTabPricePerLaborUnit,
      ]);
      await new EstimateTakeoffPage().clickAuditTrailButton();
      const cellValuesForAuditTrailRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(0);
      expect(cellValuesForAuditTrailRow).toEqual([
        USCustomItem1.CatalogNumber,
        USCustomItem1.ItemDescription,
        USCustomItem1.Quantity,
        USCustomItem1.Price,
        USCustomItem1.DiscountMultiplier,
        USCustomItem1.NetPrice,
        USCustomItem1.Labor,
        USCustomItem1.PriceLaborUnit,
        USCustomItem1.TotalPrice,
        USCustomItem1.TotalLabor,
      ]);
    });

    it('verify entered input value is not retained when navigated to Audit Trail and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickAuditTrailButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await new EstimateTakeoffPage().clickSearchButton();
      await new EstimateTakeoffPage().clickCustomItemButton();
      expect(await new CreateAndAddTakeoffItemPage().itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await new CreateAndAddTakeoffItemPage().catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await new CreateAndAddTakeoffItemPage().quantityInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
    });

    afterAll(async () => {
      await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    });
  });*/
});
