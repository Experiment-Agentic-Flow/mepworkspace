import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { CreateCustomItemHelper } from '../../../../common/helpers/estimates/takeoff/create-custom-item.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page'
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
  SearchItemUK_WithWBS1,
  SearchItemUSMechanical_WithWBS,
} from '../../../../common/data-setup/estimates/takeoff/search.data';
import { AuditTrailTest1Data } from '../../../../common/data-setup/estimates/takeoff/audit-trail.data';
import { TakeoffItemSliderPage } from '../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page';
import {
  SwissWBSCustomItem1,
  UKWBSCustomItem1,
  USWBSCustomItem1,
  USMechWBSCustomItem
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
import { DrawingsHelper } from '../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { NewGraphicalTakeoffPage } from '../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import * as BranchWiringResources from '../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as GraphicalTakeoffResources from '../../../../common/resources/estimates/estimate-takeoff/graphical-takeoff.resources.json';
import * as DrawingsResources from '../../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import { LeftHandMenuPage } from '../../../../page-models/common/left-hand-menu.page';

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
  const _drawingsHelper = new DrawingsHelper();
  const _newGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  const drawingName = DrawingsResources.WCO;
  const _leftHandMenuPage = new LeftHandMenuPage();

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
      'Swiss-GraphicalTakeoff-WBS-Tests',
      'CustomItemsId'
    );
    beforeAll(async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await _drawingsHelper.UploadAnyDrawingFile(drawingName);
      await browser.sleep(6000);
      await _leftHandMenuPage.ClickTakeoffLink();
      await browser.sleep(500);
      await _newGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
    });

    it('verify able to create a custom item with WBS and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(SwissWBSCustomItem1,"Graphical");
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        SwissWBSCustomItem1.CatalogNumber,
        SwissWBSCustomItem1.ItemDescription,
        SwissWBSCustomItem1.Manufacturer,
        SwissWBSCustomItem1.Price,
        SwissWBSCustomItem1.Labor,
        SwissWBSCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        SwissWBSCustomItem1.Catalog,
        SwissWBSCustomItem1.CatalogNumber,
        SwissWBSCustomItem1.ItemDescription,
        SwissWBSCustomItem1.WorkBreakdown,
        SwissWBSCustomItem1.Quantity,
        SwissWBSCustomItem1.Price,
        SwissWBSCustomItem1.DiscountMultiplier,
        SwissWBSCustomItem1.NetPrice,
        SwissWBSCustomItem1.Labor,
        SwissWBSCustomItem1.PriceLaborUnit,
        SwissWBSCustomItem1.TotalPrice,
        SwissWBSCustomItem1.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in work breakdown dropdown field - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SwissWBSCustomItem1.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SwissWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SwissWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SwissWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SwissWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and save the node in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SwissWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SwissWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SwissWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SwissWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SwissWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SwissWBSCustomItem1.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SwissWBSCustomItem1.WorkBreakdown]);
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

    it('Verify the newly created node is available in work breakdown dropdown field - IGH Search and Takeoff Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemCH_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - IGH Search and Takeoff Page', async () => {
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
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - IGH Search and Takeoff Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemCH_WithWBS.WorkBreakdown]);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.DeleteAllItemListsDisplayed();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CHMech,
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

    it('Verify the newly created node is available in work breakdown dropdown field - Item Library Search and Takeoff Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search and Takeoff Page', async () => {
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

    it('Verify ability to add and save the node from manage work breakdown dialog - Item Library Search and Takeoff Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemCH_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemCH_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemCH_WithWBS.WorkBreakdown]);
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of Swiss describe

  describe('UK Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUK, 'UK-GraphicalTakeoff-WBS-Tests', 'CustomItemsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await _drawingsHelper.UploadAnyDrawingFile(drawingName);
      await browser.sleep(6000);
      await _leftHandMenuPage.ClickTakeoffLink();
      await browser.sleep(500);
      await _newGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
    });

    it('verify able to create a custom item with WBS and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(UKWBSCustomItem1,'Graphical');
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        UKWBSCustomItem1.ItemDescription,
        UKWBSCustomItem1.CatalogNumber,
        UKWBSCustomItem1.SizeOne + 'x' + UKWBSCustomItem1.SizeTwo + 'x' + UKWBSCustomItem1.SizeThree,
        UKWBSCustomItem1.ItemType,
        UKWBSCustomItem1.Manufacturer,
        UKWBSCustomItem1.Price,
        UKWBSCustomItem1.Labor,
        UKWBSCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUK.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        UKWBSCustomItem1.Catalog,
        UKWBSCustomItem1.CatalogNumber,
        UKWBSCustomItem1.ItemDescription,
        UKWBSCustomItem1.SizeOne + 'x' + UKWBSCustomItem1.SizeTwo + 'x' + UKWBSCustomItem1.SizeThree,
        UKWBSCustomItem1.WorkBreakdown,
        UKWBSCustomItem1.Quantity,
        UKWBSCustomItem1.Price,
        UKWBSCustomItem1.DiscountMultiplier,
        UKWBSCustomItem1.NetPrice,
        UKWBSCustomItem1.Labor,
        UKWBSCustomItem1.PriceLaborUnit,
        UKWBSCustomItem1.TotalPrice,
        UKWBSCustomItem1.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in work breakdown dropdown field - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(UKWBSCustomItem1.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(UKWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(UKWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(UKWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(UKWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(UKWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(UKWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(UKWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(UKWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(UKWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(UKWBSCustomItem1.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([UKWBSCustomItem1.WorkBreakdown]);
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

    it('Verify the newly created node is available in work breakdown dropdown field - Luckins Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemUK_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Luckins Search Page', async () => {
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
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Luckins Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUK_WithWBS.WorkBreakdown]);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.DeleteAllItemListsDisplayed();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UKMech,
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
        CustomItemListsResources.SizeDisplayed,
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

    it('Verify the newly created node is available in work breakdown dropdown field - Item Library Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search Page', async () => {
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

    it('Verify ability to add and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUK_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUK_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUK_WithWBS.WorkBreakdown]);
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of UK describe

  describe('US Electrical Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(
      estimateUS,
      'US-Electrical-GraphicalTakeoff-WBS Tests',
      'CustomItemsId'
    );
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await browser.sleep(1000);
      await _drawingsHelper.UploadAnyDrawingFile(drawingName);
      await browser.sleep(6000);
      await _leftHandMenuPage.ClickTakeoffLink();
      await browser.sleep(2000);
      await _newGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(BranchWiringResources.OneEighthScale);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USWBSCustomItem1,'Graphical');
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USWBSCustomItem1.ItemDescription,
        USWBSCustomItem1.CatalogNumber,
        USWBSCustomItem1.SizeOne + 'x' + USWBSCustomItem1.SizeTwo + 'x' + USWBSCustomItem1.SizeThree,
        USWBSCustomItem1.ItemType,
        USWBSCustomItem1.Manufacturer,
        USWBSCustomItem1.Price,
        USWBSCustomItem1.Labor,
        USWBSCustomItem1.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USWBSCustomItem1.Catalog,
        USWBSCustomItem1.CatalogNumber,
        USWBSCustomItem1.ItemDescription,
        USWBSCustomItem1.SizeOne + 'x' + USWBSCustomItem1.SizeTwo + 'x' + USWBSCustomItem1.SizeThree,
        USWBSCustomItem1.WorkBreakdown,
        USWBSCustomItem1.Quantity,
        USWBSCustomItem1.Price,
        USWBSCustomItem1.DiscountMultiplier,
        USWBSCustomItem1.NetPrice,
        USWBSCustomItem1.Labor,
        USWBSCustomItem1.PriceLaborUnit,
        USWBSCustomItem1.TotalPrice,
        USWBSCustomItem1.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in work breakdown dropdown field - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USWBSCustomItem1.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(USWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USWBSCustomItem1.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(USWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(USWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(USWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(USWBSCustomItem1.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USWBSCustomItem1.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USWBSCustomItem1.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([USWBSCustomItem1.WorkBreakdown]);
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

    it('Verify the newly created node is available in work breakdown dropdown field - Trade Services Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemUSElectrical_WithWBS.CatalogNumber, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Trade Services Search Page', async () => {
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
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUSElectrical_WithWBS.WorkBreakdown]);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.DeleteAllItemListsDisplayed();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.USElec,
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
        CustomItemListsResources.SizeDisplayed,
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

    it('Verify the newly created node is available in work breakdown dropdown field - Item Library Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search Page', async () => {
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
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUSElectrical_WithWBS.WorkBreakdown]);
    });

    it('verify able to add an Assembly with WBS and add it to audit trail', async () => {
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

    it('Verify the newly created node is available in work breakdown dropdown field - Assemblies Search and Takeoff Page', async () => {
      await _searchHelper.selectSourceAndSearch('Steel Strut 4 x Beam Clamp + Bolt + Washer', ContentSourceResources.Assemblies);
      await browser.sleep(1500);
      await _searchPage.grid.selectRow(1);
      await _estimateTakeoffPage.clickTakeoffButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Assemblies Search and Takeoff Page', async () => {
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

    it('Verify ability to add and save the node from manage work breakdown dialog - Assemblies Search and Takeoff Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSElectrical_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUSElectrical_WithWBS.WorkBreakdown]);
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of US - Electrical describe

  describe('US Mechanical Company - Full screen takeoff page WBS Tests', () => {
    const testEstimate = _nameHandler.generateUniqueName(
      estimateUS,
      'US-Mechanical-GraphicalTakeoff-WBS Tests',
      'CustomItemsId'
    );
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
      await browser.sleep(1000);
      await _drawingsHelper.UploadAnyDrawingFile(drawingName);
      await browser.sleep(6000);
      await _leftHandMenuPage.ClickTakeoffLink();
      await browser.sleep(2000);
      await _newGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(BranchWiringResources.OneEighthScale);
    });

    it('verify able to create a custom item and add it to audit trail and custom item grid', async () => {
      await _createCustomItemHelper.createAndTakeoffCustomItem(USMechWBSCustomItem,'Graphical');
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(5000);
      expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForCustomItemRow = await _estimateTakeoffPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForCustomItemRow).toEqual([
        USMechWBSCustomItem.ItemDescription,
        USMechWBSCustomItem.CatalogNumber,
        USMechWBSCustomItem.SizeOne + 'x' + USMechWBSCustomItem.SizeTwo + 'x' + USMechWBSCustomItem.SizeThree,
        USMechWBSCustomItem.Material,
        USMechWBSCustomItem.ItemType,
        USMechWBSCustomItem.Manufacturer,
        USMechWBSCustomItem.Price,
        USMechWBSCustomItem.Labor,
        USMechWBSCustomItem.PriceLaborUnit,
      ]);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(2000);
      expect(await _auditTrailPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(1);
      const cellValuesForAuditTrailRow = await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForAuditTrailRow).toEqual([
        USMechWBSCustomItem.Catalog,
        USMechWBSCustomItem.CatalogNumber,
        USMechWBSCustomItem.ItemDescription,
        USMechWBSCustomItem.SizeOne + 'x' + USMechWBSCustomItem.SizeTwo + 'x' + USMechWBSCustomItem.SizeThree,
        USMechWBSCustomItem.WorkBreakdown,
        USMechWBSCustomItem.Quantity,
        USMechWBSCustomItem.Price,
        USMechWBSCustomItem.DiscountMultiplier,
        USMechWBSCustomItem.NetPrice,
        USMechWBSCustomItem.Labor,
        USMechWBSCustomItem.PriceLaborUnit,
        USMechWBSCustomItem.TotalPrice,
        USMechWBSCustomItem.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in work breakdown dropdown field - Custom Item Page', async () => {
      await _estimateTakeoffPage.clickCustomItemButton();
      await _createAndAddTakeoffItemPage.clickCreateItemButton();
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USMechWBSCustomItem.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USMechWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(USMechWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USMechWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USMechWBSCustomItem.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(USMechWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(USMechWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(USMechWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Custom Item Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(USMechWBSCustomItem.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(USMechWBSCustomItem.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(USMechWBSCustomItem.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([USMechWBSCustomItem.WorkBreakdown]);
    });

    it('verify able to add a Trade Service item with WBS and add it to audit trail', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchAndAddTakeoffItem(
        SearchItemUSMechanical_WithWBS.ItemDescription,
        1,
        SearchItemUSMechanical_WithWBS.Quantity,
        SearchItemUSMechanical_WithWBS.WorkBreakdown,
        SearchItemUSMechanical_WithWBS.Size
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      await browser.sleep(5000);
      const cellValuesForRow = await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        SearchItemUSMechanical_WithWBS.Catalog,
        SearchItemUSMechanical_WithWBS.CatalogNumber,
        SearchItemUSMechanical_WithWBS.ItemDescription,
        SearchItemUSMechanical_WithWBS.Size,
        SearchItemUSMechanical_WithWBS.WorkBreakdown,
        SearchItemUSMechanical_WithWBS.Quantity,
        SearchItemUSMechanical_WithWBS.Price,
        SearchItemUSMechanical_WithWBS.DiscountMultiplier,
        SearchItemUSMechanical_WithWBS.NetPrice,
        SearchItemUSMechanical_WithWBS.Labor,
        SearchItemUSMechanical_WithWBS.PriceLaborUnit,
        SearchItemUSMechanical_WithWBS.TotalPrice,
        SearchItemUSMechanical_WithWBS.TotalLabor,
      ]);
    });

    it('Verify the newly created node is available in work breakdown dropdown field - Trade Services Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchItemHelper.SearchText(SearchItemUSMechanical_WithWBS.ItemDescription, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Trade Services Search Page', async () => {
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Trade Services Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUSMechanical_WithWBS.WorkBreakdown]);
    });

    it('verify able to add an Item Library - Custom Item with WBS and add it to audit trail', async () => {
      await browser.sleep(2000);
      await _itemManagerHelper.NavigateToMyContent();
      await _itemManagerHelper.DeleteAllItemListsDisplayed();
      await _itemManagerHelper.CreateItemList(CustomItemListsResources.CustomItemList2);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.USMech,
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
        SearchItemUSMechanical_WithWBS.Quantity,
        SearchItemUSMechanical_WithWBS.WorkBreakdown
      );
      await _takeoffItemSliderPage.ClickCommitButton();
      await browser.sleep(5000);
      await _estimateTakeoffPage.clickAuditTrailButton();
      const cellValuesForRow = await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1);
      expect(cellValuesForRow).toEqual([
        CustomItemListsResources.Catalog,
        CustomItemListsResources.CustomItemCatalogNumberInitial,
        CustomItemListsResources.CustomItemDescription1,
        CustomItemListsResources.SizeDisplayed,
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

    it('Verify the newly created node is available in work breakdown dropdown field - Item Library Search Page', async () => {
      await _estimateTakeoffPage.clickSearchButton();
      await _searchPage.ClickContentSourcesDropdownArrow();
      await browser.sleep(1000);
      await _searchPage.ClickItemLibraryContent();
      await _searchItemHelper.SearchText(CustomItemListsResources.CustomItemDescription1, true);
      await _searchPage.grid.selectRow(1);
      await _searchItemHelper.ClickTakeoffItemButton();
      await browser.sleep(5000);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify the newly created node is available in manage work breakdown dialog - Item Library Search Page', async () => {
      await browser.sleep(2000);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and cancel the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndCancelSelectedNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
    });

    it('Verify ability to delete and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _manageWbs.deleteAndSaveSelectedNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _addTakeOffItemSliderPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).not.toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).not.toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickCancelButton();
    });

    it('Verify ability to add and save the node from manage work breakdown dialog - Item Library Search Page', async () => {
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      await _manageWbs.clickManageWorkBreakdown();
      await _manageWbs.addAndSaveNode(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _createAndAddTakeoffItemPage.clickWorkBreakdownInputBox();
      expect(await _manageWbs.getAllWbsNodesInWbsDropdown()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.clickManageWorkBreakdown();
      expect(await _manageWbs.getAllWbsNodesInManageWbs()).toContain(SearchItemUSMechanical_WithWBS.WorkBreakdown);
      await _manageWbs.deleteSelectedNodes([SearchItemUSMechanical_WithWBS.WorkBreakdown]);
    });

    afterAll(async () => {
      await _itemManagerHelper.DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); // End of US - Mechanical describe
}); // End of Spec
