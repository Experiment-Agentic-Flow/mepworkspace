import { browser } from "protractor";
import { EstimatesHelper } from "../../../../common/helpers/estimates/estimates.helper";
import { estimateSwissFrench, estimateUK, estimateUS } from "../../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../../common/handlers/name-handler";
import { SwissWBSCustomItem1, SwissWBSCustomItem2, UKWBSCustomItem1, UKWBSCustomItem2, USWBSCustomItem1, USWBSCustomItem2, USMechWBSCustomItem, USMechWBSCustomItem2 } from "../../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { TakeoffHelper } from "../../../../common/helpers/estimates/takeoff/takeoff-helper";
import { AddGroupingContainerPage } from "../../../../page-models/estimates/summary/add-grouping-container.page";
import { SummaryGroupByColumns } from "../../../../page-models/estimates/summary/summary-grid.columns";
import { CompanySettingsHelper } from "../../../../common/helpers/company-settings/company-settings.helper";
import {
    SwissGroupedByWBSDBGroup1, SwissGroupedByWBSDBGroup2, SwissGroupedByWBSDBItem1, SwissGroupedByWBSDBItem2, SwissGroupedByWBSDBItem3, SwissGroupedByWBSDBItem4, SwissGroupedByWBSDBItem5,
    UKGroupedByWBSDBGroup1, UKGroupedByWBSDBGroup2, UKGroupedByWBSDBItem1, UKGroupedByWBSDBItem2, UKGroupedByWBSDBItem3, UKGroupedByWBSDBItem4, UKGroupedByWBSDBItem5,
    USElecGroupedByWBSDBGroup1, USElecGroupedByWBSDBGroup2, USElecGroupedByWBSDBItem1, USElecGroupedByWBSDBItem2, USElecGroupedByWBSDBItem3, USElecGroupedByWBSDBItem4, USElecGroupedByWBSDBItem5,
    USMechGroupedByWBSDBGroup1, USMechGroupedByWBSDBGroup2, USMechGroupedByWBSDBItem1, USMechGroupedByWBSDBItem2, USMechGroupedByWBSDBItem3, USMechGroupedByWBSDBItem4, USMechGroupedByWBSDBItem5,
} from "../../../../common/data-setup/estimates/takeoff/db-items.data";
import { SearchItemCH_WithWBS, SearchItemCH_WithWBS1, SearchItemUK_WithWBS, SearchItemUK_WithWBS1, SearchItemUSElectrical_WithWBS, SearchItemUSElectrical_WithWBS1, SearchItemUSMechanical_WithWBS, SearchItemUSMechanical_WithWBS1 } from '../../../../common/data-setup/estimates/takeoff/search.data';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import { LaborPage } from "../../../../page-models/estimates/closeout/labor/labor.page";
import { BreakdownFactoringPage } from "../../../../page-models/estimates/closeout/labor/breakdown-factoring.page";
import { CloseoutPage } from "../../../../page-models/estimates/closeout/closeout.page";
import { WBSBreakdownCHGridColumns, WBSBreakdownUKGridColumns, WBSBreakdownUSElectricalGridColumns, WBSBreakdownUSMechanicalGridColumns } from '../../../../page-models/estimates/closeout/labor/wbs-breakdown-grid-columns';
import { CreateAndAddTakeoffItemPage } from '../../../../page-models/estimates/takeoff/create-add-takeoff-item.page';
import { ManageWbsPage } from '../../../../page-models/estimates/takeoff/manage-wbs.page';
import { DrawingsHelper } from '../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import * as DrawingsResources from '../../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as BranchWiringResources from '../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as GraphicalTakeoffResources from '../../../../common/resources/estimates/estimate-takeoff/graphical-takeoff.resources.json';
import { NewGraphicalTakeoffPage } from '../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';
import { SearchItemHelper } from '../../../../common/helpers/estimates/takeoff/search-item.helper';
const drawingName = DrawingsResources.WCO;

describe('Full screen takeoff , Summary and grouping items tests', () => {
    beforeAll(async () => {
        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(
                browser.params.regionLogin.email,
                browser.params.regionLogin.password
            );
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    });

    describe('Swiss Company - WBS - Summary grouping and closeout breakdown factoring items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'WBSGroupingItemsTests', 'WBSGroupingItemsTests');
        const expectedHours = '24.166';
        const expectedTotal = 'CHF 373.98';
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.CHMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
            await browser.sleep(2500);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await browser.sleep(500);
            await new NewGraphicalTakeoffPage().ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissWBSCustomItem1,'Graphical');
            await browser.refresh();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissWBSCustomItem2,'Graphical');
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, SearchItemCH_WithWBS.CatalogNumber, SearchItemCH_WithWBS.Quantity, SearchItemCH_WithWBS.WorkBreakdown);
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, SearchItemCH_WithWBS1.CatalogNumber, SearchItemCH_WithWBS1.Quantity, SearchItemCH_WithWBS1.WorkBreakdown);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().DeleteAllItemListsDisplayed();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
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
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.ItemLibray, CustomItemListsResources.CustomItemDescription1, SearchItemCH_WithWBS.Quantity, SearchItemCH_WithWBS.WorkBreakdown);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.WorkBreakdown);
        });

        it('should display correct number of group header rows when grouped by a column', async () => {
            await browser.sleep(2500);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllGroupHeaderRows()).toEqual(2);
        });

        it('should display correct column values for group header row when grouped by a column - group1', async () => {
            expect(await new SummaryPage().gridSwiss.getCellValuesForGroupHeaderRow(SwissGroupedByWBSDBGroup1.Group)).toEqual(
                ['', '', SwissGroupedByWBSDBGroup1.Group, SwissGroupedByWBSDBGroup1.TotalPrice, SwissGroupedByWBSDBGroup1.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group1 - LineItems', async () => {
            await new SummaryPage().gridSwiss.expandGroups(SwissGroupedByWBSDBGroup1.Group);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(2);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(SwissGroupedByWBSDBItem1).slice(0, 13));
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(SwissGroupedByWBSDBItem2).slice(0, 13));
            await new SummaryPage().gridSwiss.collapseGroups(SwissGroupedByWBSDBGroup1.Group);
        });

        it('should display correct column values for group header row when grouped by a column - group2', async () => {
            expect(await new SummaryPage().gridSwiss.getCellValuesForGroupHeaderRow(SwissGroupedByWBSDBGroup2.Group)).toEqual(
                ['', '', SwissGroupedByWBSDBGroup2.Group, SwissGroupedByWBSDBGroup2.TotalPrice, SwissGroupedByWBSDBGroup2.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridSwiss.expandGroups(SwissGroupedByWBSDBGroup2.Group);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(3);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(SwissGroupedByWBSDBItem3).slice(0, 13));
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(SwissGroupedByWBSDBItem4).slice(0, 13));
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(3, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(SwissGroupedByWBSDBItem5).slice(0, 13));
            await new SummaryPage().gridSwiss.collapseGroups(SwissGroupedByWBSDBGroup2.Group);
        });

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('CHF 373.98');
        });

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('24.166');
        });

        it('Verify Initial Hours and Total Global Hours in Breakdown Factoring Page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Closeout);
            await new LaborPage().ClickBreakdownFactoringStartButton();
            await browser.sleep(1000);
            expect(await new BreakdownFactoringPage().globalFactorGridCH.getAllCellValuesForRow(0)).toEqual([expectedHours, '1.000', '0.000', expectedHours]);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
        });

        it('Verify able to define breakdown by work breakdown and values based on nodes are displayed correctly', async () => {
            await new BreakdownFactoringPage().ClickAddABreakdownButton();
            await new BreakdownFactoringPage().SelectWBSBreakdownFromBreakdownDropdown();
            await browser.sleep(2000);
            expect(await new BreakdownFactoringPage().wbsBreakdownGridCH.getValueInGridCell(0, WBSBreakdownCHGridColumns.InitialHours)).toEqual('10.000');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridCH.getValueInGridCell(0, WBSBreakdownCHGridColumns.TotalWorkBreakdownHours)).toEqual('10.000');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridCH.getValueInGridCell(1, WBSBreakdownCHGridColumns.InitialHours)).toEqual('14.166');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridCH.getValueInGridCell(1, WBSBreakdownCHGridColumns.TotalWorkBreakdownHours)).toEqual('14.166');
            await new CloseoutPage().clickLaborTab();
        });

        afterAll(async () => {
            await new NavigationHelper().DirectlyTo('/graphical-takeoff');
            await new EstimateTakeoffPage().clickCustomItemButton();
            await new CreateAndAddTakeoffItemPage().clickCreateItemButton();
            await new CreateAndAddTakeoffItemPage().clickWorkBreakdownInputBox();
            await new ManageWbsPage().clickManageWorkBreakdown();
            await new ManageWbsPage().deleteSelectedNodes([SwissWBSCustomItem1.WorkBreakdown, SwissWBSCustomItem2.WorkBreakdown]);
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('UK Company - WBS - Summary grouping and closeout breakdown factoring items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'WBSGroupingItemsTests', 'WBSGroupingItemsTests');
        const expectedHours = '24.166';
        const expectedTotal = '£84.01';
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKMech);
            await browser.sleep(10000);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
            await browser.sleep(2500);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await browser.sleep(500);
            await new NewGraphicalTakeoffPage().ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKWBSCustomItem1,'Graphical');
            await browser.refresh();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKWBSCustomItem2,'Graphical');
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Luckins, SearchItemUK_WithWBS.CatalogNumber, SearchItemUK_WithWBS.Quantity, SearchItemUK_WithWBS.WorkBreakdown);
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Luckins, SearchItemUK_WithWBS1.CatalogNumber, SearchItemUK_WithWBS1.Quantity, SearchItemUK_WithWBS1.WorkBreakdown);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().DeleteAllItemListsDisplayed();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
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
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.ItemLibray, CustomItemListsResources.CustomItemDescription1, SearchItemUK_WithWBS.Quantity, SearchItemUK_WithWBS.WorkBreakdown);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.WorkBreakdown);
        });

        it('should display correct number of group header rows when grouped by a column', async () => {
            await browser.sleep(2500);
            expect(await new SummaryPage().gridUK.getNumberOfAllGroupHeaderRows()).toEqual(2);
        });

        it('should display correct column values for group header row when grouped by a column - group1', async () => {
            expect(await new SummaryPage().gridUK.getCellValuesForGroupHeaderRow(UKGroupedByWBSDBGroup1.Group)).toEqual(
                ['', '', UKGroupedByWBSDBGroup1.Group, UKGroupedByWBSDBGroup1.TotalPrice, UKGroupedByWBSDBGroup1.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group1 - LineItems', async () => {
            await new SummaryPage().gridUK.expandGroups(UKGroupedByWBSDBGroup1.Group);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(UKGroupedByWBSDBItem1).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(UKGroupedByWBSDBItem2).slice(0, 15));
            await new SummaryPage().gridUK.collapseGroups(UKGroupedByWBSDBGroup1.Group);
        });

        it('should display correct column values for group header row when grouped by a column - group2', async () => {
            expect(await new SummaryPage().gridUK.getCellValuesForGroupHeaderRow(UKGroupedByWBSDBGroup2.Group)).toEqual(
                ['', '', UKGroupedByWBSDBGroup2.Group, UKGroupedByWBSDBGroup2.TotalPrice, UKGroupedByWBSDBGroup2.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridUK.expandGroups(UKGroupedByWBSDBGroup2.Group);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(3);
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(UKGroupedByWBSDBItem3).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(UKGroupedByWBSDBItem4).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(3, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(UKGroupedByWBSDBItem5).slice(0, 15));
            await new SummaryPage().gridUK.collapseGroups(UKGroupedByWBSDBGroup2.Group);
        });

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('£84.01');
        });

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('24.166');
        });

        it('Verify Initial Hours and Total Global Hours in Breakdown Factoring Page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Closeout);
            await new LaborPage().ClickBreakdownFactoringStartButton();
            await browser.sleep(1000);
            expect(await new BreakdownFactoringPage().globalFactorGridUK.getAllCellValuesForRow(0)).toEqual([expectedHours, '1.000', '0.000', expectedHours]);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
        });

        it('Verify able to define breakdown by work breakdown and values based on nodes are displayed correctly', async () => {
            await new BreakdownFactoringPage().ClickAddABreakdownButton();
            await new BreakdownFactoringPage().SelectWBSBreakdownFromBreakdownDropdown();
            await browser.sleep(2000);
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUK.getValueInGridCell(0, WBSBreakdownUKGridColumns.InitialHours)).toEqual('10.000');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUK.getValueInGridCell(0, WBSBreakdownUKGridColumns.TotalWorkBreakdownHours)).toEqual('10.000');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUK.getValueInGridCell(1, WBSBreakdownUKGridColumns.InitialHours)).toEqual('14.166');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUK.getValueInGridCell(1, WBSBreakdownUKGridColumns.TotalWorkBreakdownHours)).toEqual('14.166');
            await new CloseoutPage().clickLaborTab();
        });

        afterAll(async () => {
            await new NavigationHelper().DirectlyTo('/graphical-takeoff');
            await new EstimateTakeoffPage().clickCustomItemButton();
            await new CreateAndAddTakeoffItemPage().clickCreateItemButton();
            await new CreateAndAddTakeoffItemPage().clickWorkBreakdownInputBox();
            await new ManageWbsPage().clickManageWorkBreakdown();
            await new ManageWbsPage().deleteSelectedNodes([UKWBSCustomItem1.WorkBreakdown, UKWBSCustomItem2.WorkBreakdown]);
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    }); 

    describe('US Electrical Company - WBS - Summary grouping and closeout breakdown factoring items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'WBSGroupingItemsTests', 'WBSGroupingItemsTests');
        const expectedHours = '24.866';
        const expectedTotal = '$216.16';
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
            await browser.sleep(7000);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
            await browser.sleep(2500);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await browser.sleep(500);
            await new NewGraphicalTakeoffPage().ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USWBSCustomItem1,'Graphical');
            await browser.refresh();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USWBSCustomItem2,'Graphical');
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, SearchItemUSElectrical_WithWBS.CatalogNumber, SearchItemUSElectrical_WithWBS.Quantity, SearchItemUSElectrical_WithWBS.WorkBreakdown);
            await browser.refresh();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, SearchItemUSElectrical_WithWBS1.CatalogNumber, SearchItemUSElectrical_WithWBS1.Quantity, SearchItemUSElectrical_WithWBS1.WorkBreakdown);
            await browser.sleep(2000);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().DeleteAllItemListsDisplayed();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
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
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.ItemLibray, CustomItemListsResources.CustomItemDescription1, SearchItemUSElectrical_WithWBS.Quantity, SearchItemUSElectrical_WithWBS.WorkBreakdown);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2000);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.WorkBreakdown);
        });

        it('should display correct number of group header rows when grouped by a column', async () => {
            await browser.sleep(2500);
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllGroupHeaderRows()).toEqual(2);
        });

        it('should display correct column values for group header row when grouped by a column - group1', async () => {
            expect(await new SummaryPage().gridUSElectrical.getCellValuesForGroupHeaderRow(USElecGroupedByWBSDBGroup1.Group)).toEqual(
                ['', '', USElecGroupedByWBSDBGroup1.Group, USElecGroupedByWBSDBGroup1.TotalPrice, USElecGroupedByWBSDBGroup1.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group1 - LineItems', async () => {
            await new SummaryPage().gridUSElectrical.expandGroups(USElecGroupedByWBSDBGroup1.Group);
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USElecGroupedByWBSDBItem1).slice(0, 15));
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USElecGroupedByWBSDBItem2).slice(0, 15));
            await new SummaryPage().gridUSElectrical.collapseGroups(USElecGroupedByWBSDBGroup1.Group);
        });

        it('should display correct column values for group header row when grouped by a column - group2', async () => {
            expect(await new SummaryPage().gridUSElectrical.getCellValuesForGroupHeaderRow(USElecGroupedByWBSDBGroup2.Group)).toEqual(
                ['', '', USElecGroupedByWBSDBGroup2.Group, USElecGroupedByWBSDBGroup2.TotalPrice, USElecGroupedByWBSDBGroup2.TotalLabor]);
        });

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridUSElectrical.expandGroups(USElecGroupedByWBSDBGroup2.Group);
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(3);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USElecGroupedByWBSDBItem3).slice(0, 15));
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USElecGroupedByWBSDBItem4).slice(0, 15));
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(3, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USElecGroupedByWBSDBItem5).slice(0, 15));
            await new SummaryPage().gridUSElectrical.collapseGroups(USElecGroupedByWBSDBGroup2.Group);
        });

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$216.16');
        });

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('24.866');
        });

        it('Verify Initial Hours and Total Global Hours in Breakdown Factoring Page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Closeout);
            await new LaborPage().ClickBreakdownFactoringStartButton();
            await browser.sleep(1000);
            expect(await new BreakdownFactoringPage().globalFactorGrid.getAllCellValuesForRow(0)).toEqual([expectedHours, '1.000', '0.000', expectedHours]);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
        });

        it('Verify able to define breakdown by work breakdown and values based on nodes are displayed correctly', async () => {
            await new BreakdownFactoringPage().ClickAddABreakdownButton();
            await browser.sleep(2000);
            await new BreakdownFactoringPage().SelectWBSBreakdownFromBreakdownDropdown();
            await browser.sleep(3000);
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUSElectrical.getValueInGridCell(0, WBSBreakdownUSElectricalGridColumns.InitialHours)).toEqual('10.200');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUSElectrical.getValueInGridCell(0, WBSBreakdownUSElectricalGridColumns.TotalWorkBreakdownHours)).toEqual('10.200');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUSElectrical.getValueInGridCell(1, WBSBreakdownUSElectricalGridColumns.InitialHours)).toEqual('14.666');
            expect(await new BreakdownFactoringPage().wbsBreakdownGridUSElectrical.getValueInGridCell(1, WBSBreakdownUSElectricalGridColumns.TotalWorkBreakdownHours)).toEqual('14.666');
            await new CloseoutPage().clickLaborTab();
        });

        afterAll(async () => {
            await new NavigationHelper().DirectlyTo('/graphical-takeoff');
            await new EstimateTakeoffPage().clickCustomItemButton();
            await new CreateAndAddTakeoffItemPage().clickCreateItemButton();
            await new CreateAndAddTakeoffItemPage().clickWorkBreakdownInputBox();
            await new ManageWbsPage().clickManageWorkBreakdown();
            await new ManageWbsPage().deleteSelectedNodes([USWBSCustomItem1.WorkBreakdown, USWBSCustomItem2.WorkBreakdown]);
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    }); 

        describe('US Mechanical Company - WBS - Summary grouping and closeout breakdown factoring items tests', () => {
            const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'WBSGroupingItemsTests', 'WBSGroupingItemsTests');
            const expectedHours = '27.316';
            const expectedTotal = '$1,864.68';
            beforeAll(async () => {
                await new NavigationHelper().DirectlyTo(PagesResources.Customers);
                await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
                await browser.sleep(3500);
                await new EstimatesHelper().createNewEstimate(testEstimate);
                await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
                await browser.sleep(2500);
                await new DrawingsPage().ClickNextBeginTakeoffButton();
                await browser.sleep(500);
                await new NewGraphicalTakeoffPage().ClickItemToSelectInScaleDropdown(GraphicalTakeoffResources.OneInTenScale);
                await new CreateCustomItemHelper().createAndTakeoffCustomItem(USMechWBSCustomItem,'Graphical');
                await browser.refresh();
                await new CreateCustomItemHelper().createAndTakeoffCustomItem(USMechWBSCustomItem2,'Graphical');
                await browser.refresh();
                await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, SearchItemUSMechanical_WithWBS.ItemDescription, SearchItemUSMechanical_WithWBS.Quantity, SearchItemUSMechanical_WithWBS.WorkBreakdown, SearchItemUSMechanical_WithWBS.Size);
                await browser.refresh();
                await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, SearchItemUSMechanical_WithWBS1.ItemDescription, SearchItemUSMechanical_WithWBS1.Quantity, SearchItemUSMechanical_WithWBS1.WorkBreakdown, SearchItemUSMechanical_WithWBS1.Size);
                await browser.sleep(2000);
                await new ItemManagerHelper().NavigateToMyContent();
                await new ItemManagerHelper().DeleteAllItemListsDisplayed();
                await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
                await new ItemManagerHelper().CreateCustomItem(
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
                await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
                await browser.sleep(3000);
                await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
                await browser.sleep(2000);
                await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.ItemLibray, CustomItemListsResources.CustomItemDescription1, SearchItemUSMechanical_WithWBS.Quantity, SearchItemUSMechanical_WithWBS.WorkBreakdown);
                await new NavigationHelper().DirectlyTo(PagesResources.Summary);
                await browser.sleep(2000);
                await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.WorkBreakdown);
            });
    
            it('should display correct number of group header rows when grouped by a column', async () => {
                await browser.sleep(2500);
                expect(await new SummaryPage().gridUSMechanical.getNumberOfAllGroupHeaderRows()).toEqual(2);
            });
    
            it('should display correct column values for group header row when grouped by a column - group1', async () => {
                expect(await new SummaryPage().gridUSMechanical.getCellValuesForGroupHeaderRow(USMechGroupedByWBSDBGroup1.Group)).toEqual(
                    ['', '', USMechGroupedByWBSDBGroup1.Group, USMechGroupedByWBSDBGroup1.TotalPrice, USMechGroupedByWBSDBGroup1.TotalLabor]);
            });
    
            it('should display correct grouped data rows when grouped by a column - group1 - LineItems', async () => {
                await new SummaryPage().gridUSMechanical.expandGroups(USMechGroupedByWBSDBGroup1.Group);
                expect(await new SummaryPage().gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
                expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USMechGroupedByWBSDBItem1).slice(0, 15));
                expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USMechGroupedByWBSDBItem2).slice(0, 15));
                await new SummaryPage().gridUSMechanical.collapseGroups(USMechGroupedByWBSDBGroup1.Group);
            });
    
            it('should display correct column values for group header row when grouped by a column - group2', async () => {
                expect(await new SummaryPage().gridUSMechanical.getCellValuesForGroupHeaderRow(USMechGroupedByWBSDBGroup2.Group)).toEqual(
                    ['', '', USMechGroupedByWBSDBGroup2.Group, USMechGroupedByWBSDBGroup2.TotalPrice, USMechGroupedByWBSDBGroup2.TotalLabor]);
            });
    
            it('should display correct grouped data rows when grouped by a column - group2', async () => {
                await new SummaryPage().gridUSMechanical.expandGroups(USMechGroupedByWBSDBGroup2.Group);
                expect(await new SummaryPage().gridUSMechanical.getNumberOfAllDataRows()).toEqual(3);
                expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USMechGroupedByWBSDBItem3).slice(0, 15));
                expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USMechGroupedByWBSDBItem4).slice(0, 15));
                expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(3, SummaryGroupByColumns.WorkBreakdown)).toEqual(Object.values(USMechGroupedByWBSDBItem5).slice(0, 15));
                await new SummaryPage().gridUSMechanical.collapseGroups(USMechGroupedByWBSDBGroup2.Group);
            });
    
            it('should display correct total price on the footer of the summary page', async () => {
                expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$1,864.68');
            });
    
            it('should display correct total labor on the footer of the summary page', async () => {
                expect(await new SummaryPage().getFooterLaborTotal()).toEqual('27.316');
            });
    
            it('Verify Initial Hours and Total Global Hours in Breakdown Factoring Page', async () => {
                await new NavigationHelper().DirectlyTo(PagesResources.Closeout);
                await new LaborPage().ClickBreakdownFactoringStartButton();
                await browser.sleep(1000);
                expect(await new BreakdownFactoringPage().globalFactorGrid.getAllCellValuesForRow(0)).toEqual([expectedHours, '1.000', '0.000', expectedHours]);
                expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
                expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
            });
    
            it('Verify able to define breakdown by work breakdown and values based on nodes are displayed correctly', async () => {
                await new BreakdownFactoringPage().ClickAddABreakdownButton();
                await browser.sleep(2000);
                await new BreakdownFactoringPage().SelectWBSBreakdownFromBreakdownDropdown();
                await browser.sleep(3000);
                expect(await new BreakdownFactoringPage().wbsBreakdownGridUSMechanical.getValueInGridCell(0, WBSBreakdownUSMechanicalGridColumns.InitialHours)).toEqual('15.741');
                expect(await new BreakdownFactoringPage().wbsBreakdownGridUSMechanical.getValueInGridCell(0, WBSBreakdownUSMechanicalGridColumns.TotalWorkBreakdownHours)).toEqual('15.741');
                expect(await new BreakdownFactoringPage().wbsBreakdownGridUSMechanical.getValueInGridCell(1, WBSBreakdownUSMechanicalGridColumns.InitialHours)).toEqual('11.575');
                expect(await new BreakdownFactoringPage().wbsBreakdownGridUSMechanical.getValueInGridCell(1, WBSBreakdownUSMechanicalGridColumns.TotalWorkBreakdownHours)).toEqual('11.575');
                await new CloseoutPage().clickLaborTab();
            });
    
            afterAll(async () => {
                await new NavigationHelper().DirectlyTo('/graphical-takeoff');
                await new EstimateTakeoffPage().clickCustomItemButton();
                await new CreateAndAddTakeoffItemPage().clickCreateItemButton();
                await new CreateAndAddTakeoffItemPage().clickWorkBreakdownInputBox();
                await new ManageWbsPage().clickManageWorkBreakdown();
                await new ManageWbsPage().deleteSelectedNodes([USWBSCustomItem1.WorkBreakdown, USWBSCustomItem2.WorkBreakdown]);
                await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
                await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
            });
        });    
    });