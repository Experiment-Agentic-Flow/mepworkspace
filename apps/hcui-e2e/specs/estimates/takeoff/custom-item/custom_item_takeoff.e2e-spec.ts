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
import { estimateUK, estimateSwissGerman, estimateUS } from '../../../../common/data-setup/estimates/create-estimate.data';
import { NameHandler } from '../../../../common/handlers/name-handler';
import { SwissCustomItem1, UKCustomItem1, USCustomItem1, USMechCustomItem1, placeHolderTexts, validationTexts, SwissAlphaNumericTexts, UKAlphaNumericTexts, USElecAlphaNumericTexts, USMechAlphaNumericTexts, SwissCustomItemTakeoff1, UKCustomItemTakeoff1, USCustomItemTakeoff1 } from '../../../../common/data-setup/estimates/takeoff/custom-item.data';
import { EstimateTakeoffPage } from '../../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { CreateAndAddTakeoffItemPage } from '../../../../page-models/estimates/takeoff/create-add-takeoff-item.page';

describe('Custom item in full screen takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimatesHelper = new EstimatesHelper();
  const _headerPage = new HeaderPage();
  const _createCustomItemHelper = new CreateCustomItemHelper();
  const _navigationHelper = new NavigationHelper();
  const _companySettingsHelper = new CompanySettingsHelper();
  const _nameHandler = new NameHandler();
  const _drawingsPage = new DrawingsPage();
  const _estimateTakeoffPage = new EstimateTakeoffPage();
  const _auditTrailPage = new AuditTrailPage();
  const _createAndAddTakeoffItemPage = new CreateAndAddTakeoffItemPage();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  describe('Swiss Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateSwissGerman, 'Swiss - CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to new fullscreen takeoff page for without drawings', async () => {
      await _drawingsPage.ClickContinueWithoutDrawingsLink();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
    });

    it('verify clicking on the pencil icon should get redirected to custom item page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await _estimateTakeoffPage.customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify expected fields are displayed in Create and Takeoff Item side panel', async () => {
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _estimateTakeoffPage.createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.priceGridCell.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item side pane', async () => {
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await _createAndAddTakeoffItemPage.priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await _createAndAddTakeoffItemPage.laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item side pane is in disabled state when Quantity is not entered', async () => {
      await _createAndAddTakeoffItemPage.enterItemDescription(validationTexts.TestItemDescription);
      expect(await _createAndAddTakeoffItemPage.createAndCommitButton.isEnabled()).toBeFalsy();
      await _createAndAddTakeoffItemPage.clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.TestQuantity);
      await _createAndAddTakeoffItemPage.clickCreateAndCommitButtonForValidation();
      expect(await _createAndAddTakeoffItemPage.getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item side pane accepts alphanumeric values', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(SwissAlphaNumericTexts);
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForRow = await _estimateTakeoffPage.gridSwiss.getAllCellValuesForRow(0);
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
      await _createCustomItemHelper.createAndTakeoffCustomItem(SwissCustomItem1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.Manufacturer,
        SwissCustomItem1.Price,
        SwissCustomItem1.Labor,
        SwissCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        SwissCustomItem1.Catalog,
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.WorkBreakdown,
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
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify existing custom item in the grid can be added to the audit trail', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
      await browser.sleep(1000);
      await _createCustomItemHelper.takeoffItem(SwissCustomItemTakeoff1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.Manufacturer,
        SwissCustomItem1.Price,
        SwissCustomItem1.Labor,
        SwissCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(3);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        SwissCustomItem1.Catalog,
        SwissCustomItem1.CatalogNumber,
        SwissCustomItem1.ItemDescription,
        SwissCustomItem1.WorkBreakdown,
        SwissCustomItemTakeoff1.Quantity,
        SwissCustomItem1.Price,
        SwissCustomItem1.DiscountMultiplier,
        SwissCustomItem1.NetPrice,
        SwissCustomItem1.Labor,
        SwissCustomItem1.PriceLaborUnit,
        SwissCustomItemTakeoff1.TotalPrice,
        SwissCustomItemTakeoff1.TotalLabor,
      ]);
    });

    it('verify Quantity validation message in Takeoff Item side pane', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
      await browser.sleep(2000);
      await _createAndAddTakeoffItemPage.clickTakeoffButton();
      await browser.sleep(1000);
      await _createAndAddTakeoffItemPage.enterTakeOffItemQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getTakeoffQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickTakeoffItemQuantityClearButton();
    });


    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });

 describe('UK Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUK, 'UK - CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    }); 

    it('verify navigation to new fullscreen takeoff page for without drawings', async () => {
      await _drawingsPage.ClickContinueWithoutDrawingsLink();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
    });

    it('verify clicking on the pencil icon should get redirected to custom item page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await _estimateTakeoffPage.customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify expected fields are displayed in Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _estimateTakeoffPage.createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.priceGridCell.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item side pane', async () => {
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeOne
      );
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeTwo
      );
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeThree
      );
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemType
      );
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await _createAndAddTakeoffItemPage.priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await _createAndAddTakeoffItemPage.laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item side pane is in disabled state when Quantity is not entered', async () => {
      await _createAndAddTakeoffItemPage.enterItemDescription(validationTexts.TestItemDescription);
      expect(await _createAndAddTakeoffItemPage.createAndCommitButton.isEnabled()).toBeFalsy();
      await _createAndAddTakeoffItemPage.clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.TestQuantity);
      await _createAndAddTakeoffItemPage.clickCreateAndCommitButtonForValidation();
      expect(await _createAndAddTakeoffItemPage.getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item side pane accepts alphanumeric values', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(UKAlphaNumericTexts);
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForRow = await _estimateTakeoffPage.gridUK.getAllCellValuesForRow(0);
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
      await _createCustomItemHelper.createAndTakeoffCustomItem(UKCustomItem1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        UKCustomItem1.ItemDescription,
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.SizeOne + 'x' + UKCustomItem1.SizeTwo + 'x' + UKCustomItem1.SizeThree,
        UKCustomItem1.ItemType,
        UKCustomItem1.Manufacturer,
        UKCustomItem1.Price,
        UKCustomItem1.Labor,
        UKCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        UKCustomItem1.Catalog,
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.ItemDescription,
        UKCustomItem1.SizeOne + 'x' + UKCustomItem1.SizeTwo + 'x' + UKCustomItem1.SizeThree,
        UKCustomItem1.WorkBreakdown,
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
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify existing custom item in the grid can be added to the audit trail', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
      await browser.sleep(1000);
      await _createCustomItemHelper.takeoffItem(UKCustomItemTakeoff1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        UKCustomItem1.ItemDescription,
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.SizeOne + 'x' + UKCustomItem1.SizeTwo + 'x' + UKCustomItem1.SizeThree,
        UKCustomItem1.ItemType,
        UKCustomItem1.Manufacturer,
        UKCustomItem1.Price,
        UKCustomItem1.Labor,
        UKCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(3);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        UKCustomItem1.Catalog,
        UKCustomItem1.CatalogNumber,
        UKCustomItem1.ItemDescription,
        UKCustomItem1.SizeOne + 'x' + UKCustomItem1.SizeTwo + 'x' + UKCustomItem1.SizeThree,
        UKCustomItem1.WorkBreakdown,
        UKCustomItemTakeoff1.Quantity,
        UKCustomItem1.Price,
        UKCustomItem1.DiscountMultiplier,
        UKCustomItem1.NetPrice,
        UKCustomItem1.Labor,
        UKCustomItem1.PriceLaborUnit,
        UKCustomItemTakeoff1.TotalPrice,
        UKCustomItemTakeoff1.TotalLabor,
      ]);
    });

    it('verify Quantity validation message in Takeoff Item side pane', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridUK.clickSpecificRow(1);
      await browser.sleep(2000);
      await _createAndAddTakeoffItemPage.clickTakeoffButton();
      await browser.sleep(1000);
      await _createAndAddTakeoffItemPage.enterTakeOffItemQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getTakeoffQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickTakeoffItemQuantityClearButton();
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); 

  describe('US Electrical Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'US-Electrical CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to new fullscreen takeoff page for without drawings', async () => {
      await _drawingsPage.ClickContinueWithoutDrawingsLink();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
    });

    it('verify clicking on the pencil icon should get redirected to custom item page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await _estimateTakeoffPage.customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify expected fields are displayed in Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _estimateTakeoffPage.createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.priceGridCell.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item side pane', async () => {
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeOne
      );
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeTwo
      );
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeThree
      );
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemType
      );
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await _createAndAddTakeoffItemPage.priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await _createAndAddTakeoffItemPage.laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item side pane is in disabled state when Quantity is not entered', async () => {
      await _createAndAddTakeoffItemPage.enterItemDescription(validationTexts.TestItemDescription);
      expect(await _createAndAddTakeoffItemPage.createAndCommitButton.isEnabled()).toBeFalsy();
      await _createAndAddTakeoffItemPage.clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.TestQuantity);
      await _createAndAddTakeoffItemPage.clickCreateAndCommitButtonForValidation();
      expect(await _createAndAddTakeoffItemPage.getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item side pane accepts alphanumeric values', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USElecAlphaNumericTexts);
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForRow = await _estimateTakeoffPage.gridUSElectrical.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        USElecAlphaNumericTexts.ItemDescription,
        USElecAlphaNumericTexts.CatalogNumber,
        USElecAlphaNumericTexts.SizeOne + 'x' + USElecAlphaNumericTexts.SizeTwo + 'x' + USElecAlphaNumericTexts.SizeThree,
        USElecAlphaNumericTexts.ItemType,
        USElecAlphaNumericTexts.Manufacturer,
        USElecAlphaNumericTexts.Price,
        USElecAlphaNumericTexts.Labor,
        USElecAlphaNumericTexts.PriceTabPricePerLaborUnit,
      ]);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USCustomItem1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USCustomItem1.ItemDescription,
        USCustomItem1.CatalogNumber,
        USCustomItem1.SizeOne + 'x' + USCustomItem1.SizeTwo + 'x' + USCustomItem1.SizeThree,
        USCustomItem1.ItemType,
        USCustomItem1.Manufacturer,
        USCustomItem1.Price,
        USCustomItem1.Labor,
        USCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USCustomItem1.Catalog,
        USCustomItem1.CatalogNumber,
        USCustomItem1.ItemDescription,
        USCustomItem1.SizeOne + 'x' + USCustomItem1.SizeTwo + 'x' + USCustomItem1.SizeThree,
        USCustomItem1.WorkBreakdown,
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
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify existing custom item in the grid can be added to the audit trail', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
      await browser.sleep(1000);
      await _createCustomItemHelper.takeoffItem(USCustomItemTakeoff1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USCustomItem1.ItemDescription,
        USCustomItem1.CatalogNumber,
        USCustomItem1.SizeOne + 'x' + USCustomItem1.SizeTwo + 'x' + USCustomItem1.SizeThree,
        USCustomItem1.ItemType,
        USCustomItem1.Manufacturer,
        USCustomItem1.Price,
        USCustomItem1.Labor,
        USCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(3);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USCustomItem1.Catalog,
        USCustomItem1.CatalogNumber,
        USCustomItem1.ItemDescription,
        USCustomItem1.SizeOne + 'x' + USCustomItem1.SizeTwo + 'x' + USCustomItem1.SizeThree,
        USCustomItem1.WorkBreakdown,
        USCustomItemTakeoff1.Quantity,
        USCustomItem1.Price,
        USCustomItem1.DiscountMultiplier,
        USCustomItem1.NetPrice,
        USCustomItem1.Labor,
        USCustomItem1.PriceLaborUnit,
        USCustomItemTakeoff1.TotalPrice,
        USCustomItemTakeoff1.TotalLabor,
      ]);
    });

    it('verify Quantity validation message in Takeoff Item side pane', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridUSElectrical.clickSpecificRow(1);
      await browser.sleep(2000);
      await _createAndAddTakeoffItemPage.clickTakeoffButton();
      await browser.sleep(1000);
      await _createAndAddTakeoffItemPage.enterTakeOffItemQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getTakeoffQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickTakeoffItemQuantityClearButton();
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });

  describe('US Mechanical Company - Full screen takeoff - Custom Item page Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'US-Mechanical CustomItemTests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to new fullscreen takeoff page for without drawings', async () => {
      await _drawingsPage.ClickContinueWithoutDrawingsLink();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
    });

    it('verify clicking on the pencil icon should get redirected to custom item page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
      expect(await _estimateTakeoffPage.customItemGrid.isDisplayed()).toBeTruthy();
    });

    it('verify expected fields are displayed in Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _estimateTakeoffPage.createAndTakeoffSliderPanel.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.quantityInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemIsDropDown.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.materialInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.priceGridCell.isDisplayed()).toBeTruthy();
      expect(await _createAndAddTakeoffItemPage.laborGridCell.isDisplayed()).toBeTruthy();
    });

    it('verify placeholder texts of Create and Takeoff Item side pane', async () => {
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      expect(await _createAndAddTakeoffItemPage.sizeOneInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeOne
      );
      expect(await _createAndAddTakeoffItemPage.sizeTwoInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeTwo
      );
      expect(await _createAndAddTakeoffItemPage.sizeThreeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.SizeThree
      );
      expect(await _createAndAddTakeoffItemPage.materialInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Material
      );
      expect(await _createAndAddTakeoffItemPage.itemTypeInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemType
      );
      expect(await _createAndAddTakeoffItemPage.manufacturerInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.Manufacturer
      );
      expect(await _createAndAddTakeoffItemPage.priceGridCell.getText()).toEqual(placeHolderTexts.Price);
      expect(await _createAndAddTakeoffItemPage.laborGridCell.getText()).toEqual(placeHolderTexts.Labor);
    });

    it('verify Quantity validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickQuantityClearButton();
    });

    it('verify Create and Commit button of Create and Takeoff Item side pane is in disabled state when Quantity is not entered', async () => {
      await _createAndAddTakeoffItemPage.enterItemDescription(validationTexts.TestItemDescription);
      expect(await _createAndAddTakeoffItemPage.createAndCommitButton.isEnabled()).toBeFalsy();
      await _createAndAddTakeoffItemPage.clickDescriptionClearButton();
    });

    it('verify Item Description mandatory field validation message of Create and Takeoff Item side pane', async () => {
      await _createAndAddTakeoffItemPage.enterQuantity(validationTexts.TestQuantity);
      await _createAndAddTakeoffItemPage.clickCreateAndCommitButtonForValidation();
      expect(await _createAndAddTakeoffItemPage.getItemDescriptionWarningMessage()).toEqual(
        validationTexts.ItemDescriptionWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify Item Description, Catalogue Number and Size fields in Create and Takeoff Item side pane accepts alphanumeric values', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USMechAlphaNumericTexts);
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForRow = await _estimateTakeoffPage.gridUSMechanical.getAllCellValuesForRow(0);
      expect(cellValuesForRow).toEqual([
        USMechAlphaNumericTexts.ItemDescription,
        USMechAlphaNumericTexts.CatalogNumber,
        USMechAlphaNumericTexts.SizeOne + 'x' + USMechAlphaNumericTexts.SizeTwo + 'x' + USMechAlphaNumericTexts.SizeThree,
        USMechAlphaNumericTexts.Material,
        USMechAlphaNumericTexts.ItemType,
        USMechAlphaNumericTexts.Manufacturer,
        USMechAlphaNumericTexts.Price,
        USMechAlphaNumericTexts.Labor,
        USMechAlphaNumericTexts.PriceTabPricePerLaborUnit,
      ]);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USMechCustomItem1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USMechCustomItem1.ItemDescription,
        USMechCustomItem1.CatalogNumber,
        USMechCustomItem1.SizeOne + 'x' + USMechCustomItem1.SizeTwo + 'x' + USMechCustomItem1.SizeThree,
        USMechCustomItem1.Material,
        USMechCustomItem1.ItemType,
        USMechCustomItem1.Manufacturer,
        USMechCustomItem1.Price,
        USMechCustomItem1.Labor,
        USMechCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USMechCustomItem1.Catalog,
        USMechCustomItem1.CatalogNumber,
        USMechCustomItem1.ItemDescription,
        USMechCustomItem1.SizeOne + 'x' + USMechCustomItem1.SizeTwo + 'x' + USMechCustomItem1.SizeThree,
        USMechCustomItem1.WorkBreakdown,
        USMechCustomItem1.Quantity,
        USMechCustomItem1.Price,
        USMechCustomItem1.DiscountMultiplier,
        USMechCustomItem1.NetPrice,
        USMechCustomItem1.Labor,
        USMechCustomItem1.PriceLaborUnit,
        USMechCustomItem1.TotalPrice,
        USMechCustomItem1.TotalLabor,
      ]);
    });

    it('verify entered input value is not retained when navigated to Audit Trail and comes back to custom-item page', async () => {
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify entered input value is not retained when navigated to search and comes back to custom-item page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      expect(await _createAndAddTakeoffItemPage.itemDescriptionInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.ItemDescription
      );
      expect(await _createAndAddTakeoffItemPage.catalogNumberInputBox.getAttribute('placeholder')).toEqual(
        placeHolderTexts.CatalogNumber
      );
      expect(await _createAndAddTakeoffItemPage.quantityInputBoxPlaceholder.getAttribute('data-dx_placeholder')).toEqual(
        placeHolderTexts.Quantity
      );
      await _createAndAddTakeoffItemPage.clickCancelButton();
    });

    it('verify existing custom item in the grid can be added to the audit trail', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
      await browser.sleep(1000);
      await _createCustomItemHelper.takeoffItem(USCustomItemTakeoff1);
      await browser.sleep(2500);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USMechCustomItem1.ItemDescription,
        USMechCustomItem1.CatalogNumber,
        USMechCustomItem1.SizeOne + 'x' + USMechCustomItem1.SizeTwo + 'x' + USMechCustomItem1.SizeThree,
        USMechCustomItem1.Material,
        USMechCustomItem1.ItemType,
        USMechCustomItem1.Manufacturer,
        USMechCustomItem1.Price,
        USMechCustomItem1.Labor,
        USMechCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(3);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USMechCustomItem1.Catalog,
        USMechCustomItem1.CatalogNumber,
        USMechCustomItem1.ItemDescription,
        USMechCustomItem1.SizeOne + 'x' + USMechCustomItem1.SizeTwo + 'x' + USMechCustomItem1.SizeThree,
        USMechCustomItem1.WorkBreakdown,
        USCustomItemTakeoff1.Quantity,
        USMechCustomItem1.Price,
        USMechCustomItem1.DiscountMultiplier,
        USMechCustomItem1.NetPrice,
        USMechCustomItem1.Labor,
        USMechCustomItem1.PriceLaborUnit,
        USCustomItemTakeoff1.TotalPrice,
        USCustomItemTakeoff1.TotalLabor,
      ]);
    });

    it('verify Quantity validation message in Takeoff Item side pane', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2000);
      await _estimateTakeoffPage.gridUSMechanical.clickSpecificRow(1);
      await browser.sleep(2000);
      await _createAndAddTakeoffItemPage.clickTakeoffButton();
      await browser.sleep(1000);
      await _createAndAddTakeoffItemPage.enterTakeOffItemQuantity(validationTexts.invalidQuantity);
      expect(await _createAndAddTakeoffItemPage.getTakeoffQuantityWarningMessage()).toEqual(
        validationTexts.QuantityWarningMessage
      );
      await _createAndAddTakeoffItemPage.clickTakeoffItemQuantityClearButton();
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });
});
