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
  estimateUS,
  estimateSwissFrench,
} from '../../../../common/data-setup/estimates/create-estimate.data';
import { NameHandler } from '../../../../common/handlers/name-handler';
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';
import { SearchItemHelper } from '../../../../common/helpers/estimates/takeoff/search-item.helper';
import { SearchHelper } from '../../../../common/helpers/estimates/takeoff/search.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import { TakeoffHelper } from '../../../../common/helpers/estimates/takeoff/takeoff-helper';
import {
  SearchItemUK_WithWBS,
  SearchItemCH_WithWBS,
  SearchItemUSElectrical_WithWBS,
} from '../../../../common/data-setup/estimates/takeoff/search.data';
import { AuditTrailTest1Data } from '../../../../common/data-setup/estimates/takeoff/audit-trail.data';
import { TakeoffItemSliderPage } from '../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page';
import {
  SwissWBSCustomItem,
  UKWBSCustomItem,
  USWBSCustomItem,
} from '../../../../common/data-setup/estimates/takeoff/custom-item.data';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { EstimateTakeoffPage } from '../../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { CreateAndAddTakeoffItemPage } from '../../../../page-models/estimates/takeoff/create-add-takeoff-item.page';
import { ManageWbsPage } from '../../../../page-models/estimates/takeoff/manage-wbs.page';
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";

describe('Full Screen Takeoff - WBS test cases', () => {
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
  const _searchPage = new SearchPage();
  const _searchItemHelper = new SearchItemHelper();
  const _takeoffHelper = new TakeoffHelper();
  const _takeoffItemSliderPage = new TakeoffItemSliderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _createAndAddTakeoffItemPage = new CreateAndAddTakeoffItemPage();
  const _screenshotHandler = new ScreenshotHandler();
  const _manageWbs = new ManageWbsPage();
  const _addTakeOffItemSliderPage = new AddTakeoffItemSliderPage();
  const _searchHelper = new SearchHelper();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  describe('Swiss Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(
      estimateSwissFrench,
      'Swiss-FullscreenTakeoff-WBS-Tests',
      'CustomItemsId'
    );
    beforeAll(async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwissCompany);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await _drawingsPage.ClickNextBeginTakeoffButton();
      await _estimateTakeoffPage.clickCustomItemButton();
    });

    it('verify able to create a custom item with WBS and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(SwissWBSCustomItem);
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        SwissWBSCustomItem.CatalogNumber,
        SwissWBSCustomItem.ItemDescription,
        SwissWBSCustomItem.Manufacturer,
        SwissWBSCustomItem.Price,
        SwissWBSCustomItem.Labor,
        SwissWBSCustomItem.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        SwissWBSCustomItem.Catalog,
        SwissWBSCustomItem.CatalogNumber,
        SwissWBSCustomItem.ItemDescription,
        SwissWBSCustomItem.WorkBreakdown,
        SwissWBSCustomItem.Quantity,
        SwissWBSCustomItem.Price,
        SwissWBSCustomItem.DiscountMultiplier,
        SwissWBSCustomItem.NetPrice,
        SwissWBSCustomItem.Labor,
        SwissWBSCustomItem.PriceLaborUnit,
        SwissWBSCustomItem.TotalPrice,
        SwissWBSCustomItem.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SwissWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SwissWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SwissWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SwissWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and save the node in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SwissWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SwissWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SwissWBSCustomItem.WorkBreakdown);
    });

    it('verify able to add an IGH item with WBS and add it to audit trail', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchAndAddTakeoffItem(
        SearchItemCH_WithWBS.CatalogNumber,
        1,
        SearchItemCH_WithWBS.Quantity,
        SearchItemCH_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(5000);
      const cellValuesForRow = await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        SearchItemCH_WithWBS.Catalog,
        SearchItemCH_WithWBS.CatalogNumber,
        SearchItemCH_WithWBS.ItemDescription,
        SearchItemCH_WithWBS.WorkBreakdown,
        SearchItemCH_WithWBS.Quantity,
        SearchItemCH_WithWBS.Price,
        SearchItemCH_WithWBS.DiscountMultiplier,
        SearchItemCH_WithWBS.NetPrice,
        SearchItemCH_WithWBS.Labor,
        SearchItemCH_WithWBS.PriceLaborUnit,
        SearchItemCH_WithWBS.TotalPrice,
        SearchItemCH_WithWBS.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - IGH Search and Takeoff Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemCH_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - IGH Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - IGH Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.Swiss_Company,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        CustomItemListsResources.CustomItemList2,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      await browser.sleep(1000);
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await browser.sleep(3000);
      await _estimatesHelper.ClickOnEstimate(testEstimate.estimateName);
      await browser.sleep(2000);

      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await browser.sleep(1000);
      await _searchItemHelper.SearchAndAddTakeoffItem(
        CustomItemListsResources.CustomItemDescription1,
        1,
        SearchItemCH_WithWBS.Quantity,
        SearchItemCH_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      const cellValuesForRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        CustomItemListsResources.Catalog,
        CustomItemListsResources.CustomItemCatalogNumberInitial,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.WorkBreakdownDisplayed,
        CustomItemListsResources.Quantity_1,
        CustomItemListsResources.Price,
        CustomItemListsResources.DiscountMultiplier,
        CustomItemListsResources.NetPrice,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.TotalPrice,
        CustomItemListsResources.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search and Takeoff Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Item Library Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Item Library Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of Swiss describe

  describe('UK Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUK, 'UK-FullscreenTakeoff-WBS-Tests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKCompany);
      await browser.sleep(5000);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await _drawingsPage.ClickNextBeginTakeoffButton();
      await _estimateTakeoffPage.clickCustomItemButton();
    });

    it('verify able to create a custom item with WBS and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(UKWBSCustomItem);
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        UKWBSCustomItem.ItemDescription,
        UKWBSCustomItem.CatalogNumber,
        UKWBSCustomItem.SizeOne + 'x' + UKWBSCustomItem.SizeTwo + 'x' + UKWBSCustomItem.SizeThree,
        UKWBSCustomItem.ItemType,
        UKWBSCustomItem.Manufacturer,
        UKWBSCustomItem.Price,
        UKWBSCustomItem.Labor,
        UKWBSCustomItem.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        UKWBSCustomItem.Catalog,
        UKWBSCustomItem.CatalogNumber,
        UKWBSCustomItem.ItemDescription,
        UKWBSCustomItem.SizeOne + 'x' + UKWBSCustomItem.SizeTwo + 'x' + UKWBSCustomItem.SizeThree,
        UKWBSCustomItem.WorkBreakdown,
        UKWBSCustomItem.Quantity,
        UKWBSCustomItem.Price,
        UKWBSCustomItem.DiscountMultiplier,
        UKWBSCustomItem.NetPrice,
        UKWBSCustomItem.Labor,
        UKWBSCustomItem.PriceLaborUnit,
        UKWBSCustomItem.TotalPrice,
        UKWBSCustomItem.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(UKWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(UKWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(UKWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(UKWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(UKWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(UKWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(UKWBSCustomItem.WorkBreakdown);
    });

    it('verify able to add a Luckins item with WBS and add it to audit trail', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchAndAddTakeoffItem(
        SearchItemUK_WithWBS.CatalogNumber,
        1,
        SearchItemUK_WithWBS.Quantity,
        SearchItemUK_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(5000);
      const cellValuesForRow = await _auditTrailPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        SearchItemUK_WithWBS.Catalog,
        SearchItemUK_WithWBS.CatalogNumber,
        SearchItemUK_WithWBS.ItemDescription,
        SearchItemUK_WithWBS.Size,
        SearchItemUK_WithWBS.WorkBreakdown,
        SearchItemUK_WithWBS.Quantity,
        SearchItemUK_WithWBS.Price,
        SearchItemUK_WithWBS.DiscountMultiplier,
        SearchItemUK_WithWBS.NetPrice,
        SearchItemUK_WithWBS.Labor,
        SearchItemUK_WithWBS.PriceLaborUnit,
        SearchItemUK_WithWBS.TotalPrice,
        SearchItemUK_WithWBS.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Luckins Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemUK_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Luckins Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Luckins Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UK_Company,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        CustomItemListsResources.CustomItemList2,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.sleep(1000);
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await browser.sleep(3000);
      await _estimatesHelper.ClickOnEstimate(testEstimate.estimateName);
      await browser.sleep(2000);

      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await browser.sleep(1000);
      await _searchItemHelper.SearchAndAddTakeoffItem(
        CustomItemListsResources.CustomItemDescription1,
        1,
        SearchItemUK_WithWBS.Quantity,
        SearchItemUK_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      const cellValuesForRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        CustomItemListsResources.Catalog,
        CustomItemListsResources.CustomItemCatalogNumberInitial,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.CustomItemEmptySize,
        CustomItemListsResources.WorkBreakdownDisplayed,
        CustomItemListsResources.Quantity_1,
        CustomItemListsResources.Price,
        CustomItemListsResources.DiscountMultiplier,
        CustomItemListsResources.NetPrice,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.TotalPrice,
        CustomItemListsResources.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of UK describe

  describe('US Electrical Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(
      estimateUS,
      'US-Electrical-FullscreenTakeoff-WBS Tests',
      'CustomItemsId'
    );
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USCompany);
      await _companySettingsHelper.selectIndustry(CompanySettingsResources.Electrical);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await _drawingsPage.ClickNextBeginTakeoffButton();
      await _estimateTakeoffPage.clickCustomItemButton();
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USWBSCustomItem);
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USWBSCustomItem.ItemDescription,
        USWBSCustomItem.CatalogNumber,
        USWBSCustomItem.SizeOne + 'x' + USWBSCustomItem.SizeTwo + 'x' + USWBSCustomItem.SizeThree,
        USWBSCustomItem.ItemType,
        USWBSCustomItem.Manufacturer,
        USWBSCustomItem.Price,
        USWBSCustomItem.Labor,
        USWBSCustomItem.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USWBSCustomItem.Catalog,
        USWBSCustomItem.CatalogNumber,
        USWBSCustomItem.ItemDescription,
        USWBSCustomItem.SizeOne + 'x' + USWBSCustomItem.SizeTwo + 'x' + USWBSCustomItem.SizeThree,
        USWBSCustomItem.WorkBreakdown,
        USWBSCustomItem.Quantity,
        USWBSCustomItem.Price,
        USWBSCustomItem.DiscountMultiplier,
        USWBSCustomItem.NetPrice,
        USWBSCustomItem.Labor,
        USWBSCustomItem.PriceLaborUnit,
        USWBSCustomItem.TotalPrice,
        USWBSCustomItem.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(USWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(USWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(USWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(USWBSCustomItem.WorkBreakdown);
    });

    it('verify able to add a Trade Service item with WBS and add it to audit trail', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchAndAddTakeoffItem(
        SearchItemUSElectrical_WithWBS.CatalogNumber,
        1,
        SearchItemUSElectrical_WithWBS.Quantity,
        SearchItemUSElectrical_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(5000);
      const cellValuesForRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        SearchItemUSElectrical_WithWBS.Catalog,
        SearchItemUSElectrical_WithWBS.CatalogNumber,
        SearchItemUSElectrical_WithWBS.ItemDescription,
        SearchItemUSElectrical_WithWBS.Size,
        SearchItemUSElectrical_WithWBS.WorkBreakdown,
        SearchItemUSElectrical_WithWBS.Quantity,
        SearchItemUSElectrical_WithWBS.Price,
        SearchItemUSElectrical_WithWBS.DiscountMultiplier,
        SearchItemUSElectrical_WithWBS.NetPrice,
        SearchItemUSElectrical_WithWBS.Labor,
        SearchItemUSElectrical_WithWBS.PriceLaborUnit,
        SearchItemUSElectrical_WithWBS.TotalPrice,
        SearchItemUSElectrical_WithWBS.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Trade Services Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemUSElectrical_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.US_Company,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        CustomItemListsResources.CustomItemList2,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      await browser.sleep(1000);
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await browser.sleep(3000);
      await _estimatesHelper.ClickOnEstimate(testEstimate.estimateName);
      await browser.sleep(2000);

      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContentThrid();
      await browser.sleep(1000);
      await _searchItemHelper.SearchAndAddTakeoffItem(
        CustomItemListsResources.CustomItemDescription1,
        1,
        SearchItemUSElectrical_WithWBS.Quantity,
        SearchItemUSElectrical_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      const cellValuesForRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        CustomItemListsResources.Catalog,
        CustomItemListsResources.CustomItemCatalogNumberInitial,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.CustomItemEmptySize,
        CustomItemListsResources.WorkBreakdownDisplayed,
        CustomItemListsResources.Quantity_1,
        CustomItemListsResources.Price,
        CustomItemListsResources.DiscountMultiplier,
        CustomItemListsResources.NetPrice,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.TotalPrice,
        CustomItemListsResources.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContentThrid();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('verify able to add an Assembly with WBS and add it to audit trail', async () => {
      await _manageWbs.clickCancelButton();
      await _addTakeOffItemSliderPage.clickCancelButton();
      await _takeoffHelper.takeoffSearchedItem(
        ContentSourceResources.Assemblies,
        'Steel Strut 4 x Beam Clamp + Bolt + Washer',
        '10.00',
        'Ground Floor'
      );
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(1500);
      expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(4);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1)).toEqual(
        AuditTrailTest1Data.AuditTrailGridWBSItem
      );
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Assemblies Search and Takeoff Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchHelper.selectSourceAndSearch('Steel Strut 4 x Beam Clamp + Bolt + Washer',ContentSourceResources.Assemblies);
      await browser.sleep(1500);
      await _searchPage.grid.selectRow(1);
      await _estimateTakeoffPage.clickTakeoffButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Assemblies Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Assemblies Search and Takeoff Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of US - Electrical describe
}); // End of Spec
