import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateSwissFrench, estimateUK, estimateUS } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SwissCustomItemWith0Labor, SwissCustomItemWith0Price, SwissGroupedByManufacturerCustomItem1, SwissGroupedByManufacturerCustomItem2, UKCustomItem1, UKCustomItem2, UKCustomItemWith0Labor, UKCustomItemWith0Price, UKGroupedByItemTypeCustomItem1, UKGroupedByItemTypeCustomItem2 } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import * as ContentSourceResources from '../../../common/resources/estimates/takeoff/content-source.resources.json';
import { TakeoffHelper } from "../../../common/helpers/estimates/takeoff/takeoff-helper";
import { AddGroupingContainerPage } from "../../../page-models/estimates/summary/add-grouping-container.page";
import { SummaryGroupByColumns } from "../../../page-models/estimates/summary/summary-grid.columns";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";
import { SwissGroupedByManufacturerDBItem1, SwissGroupedByManufacturerDBItem2, UKGroupedByItemTypeDBItem1, UKGroupedByItemTypeDBItem2 } from "../../../common/data-setup/estimates/takeoff/db-items.data";
import { AssembliesTest1Data } from "../../../common/data-setup/estimates/takeoff/assemblies.data";
import { DrawingsPage } from "../../../page-models/estimates/estimate-setup/drawings.page";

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
    })

    describe('Swiss Company - Full screen takeoff, Summary and grouping items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'GroupingItemsTests', 'GroupingItemsTests');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.CHMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Labor);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, '4503856', '10.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, '10343700', '10.00');
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.Manufacturer);
        })

        it('should display correct number of group header rows when grouped by a column', async () => {
            await browser.sleep(2500);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllGroupHeaderRows()).toEqual(3);
        })

        it('should display correct column values for group header row when grouped by a column - group1', async () => { 
            expect(await new SummaryPage().gridSwiss.getCellValuesForGroupHeaderRow('Debrunner Acifer SA - Fixation / Outils')).toEqual(
                ['', '', SwissGroupedByManufacturerDBItem1.Manufacture, SwissGroupedByManufacturerDBItem1.TotalPrice, SwissGroupedByManufacturerDBItem1.TotalLabor]);
        })

        it('should display correct grouped data rows when grouped by a column - group1', async () => { 
            await new SummaryPage().gridSwiss.expandGroups('Debrunner Acifer SA - Fixation / Outils');
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(1);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.Manufacturer)).toEqual(Object.values(SwissGroupedByManufacturerDBItem1).slice(0,12));
            await new SummaryPage().gridSwiss.collapseGroups('Debrunner Acifer SA - Fixation / Outils');
        })

        it('should display correct column values for group header row when grouped by a column - group2', async () => { 
            expect(await new SummaryPage().gridSwiss.getCellValuesForGroupHeaderRow('Hoval AG')).toEqual(
                ['', '', SwissGroupedByManufacturerDBItem2.Manufacture, SwissGroupedByManufacturerDBItem2.TotalPrice, SwissGroupedByManufacturerDBItem2.TotalLabor]);
        })

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridSwiss.expandGroups('Hoval AG');
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(1);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.Manufacturer)).toEqual(Object.values(SwissGroupedByManufacturerDBItem2).slice(0,12));
            await new SummaryPage().gridSwiss.collapseGroups('Hoval AG');
        })

        it('should display correct column values for group header row when grouped by a column - group3', async () => { 
            expect(await new SummaryPage().gridSwiss.getCellValuesForGroupHeaderRow('Siemens')).toEqual(
                ['', '', SwissGroupedByManufacturerCustomItem1.Manufacturer, '50.00', '10.000']);
        })

        it('should display correct grouped data rows when grouped by a column - group3', async () => {
            await new SummaryPage().gridSwiss.expandGroups('Siemens');
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(2);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.Manufacturer)).toEqual(Object.values(SwissGroupedByManufacturerCustomItem1).slice(0,12));
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.Manufacturer)).toEqual(Object.values(SwissGroupedByManufacturerCustomItem2).slice(0,12));
            await new SummaryPage().gridSwiss.collapseGroups('Siemens');
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('CHF 12’824.60');
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('10.000');
        })

    })

    describe('UK Company - Full screen takeoff, Summary and grouping items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'GroupingSummaryTests', 'GroupingSummaryTests');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo(PagesResources.EstimateTakeoff);
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem2);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Luckins, 'ACONLED/FBEND', '34.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Luckins, 'EPB110010', '34.00');
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.ItemType);
            await browser.sleep(3000);
        })

        it('should display correct number of group header rows when grouped by a column', async () => {
            expect(await new SummaryPage().gridUK.getNumberOfAllGroupHeaderRows()).toEqual(3);
        })

        it('should display correct column values for group header row when grouped by "Item Type" - group1', async () => {
            expect(await new SummaryPage().gridUK.getCellValuesForGroupHeaderRow('Bend')).toEqual(
                ['', '', UKGroupedByItemTypeDBItem1.ItemType, UKGroupedByItemTypeDBItem1.TotalPrice, UKGroupedByItemTypeDBItem1.TotalLabor]);
        })

        it('should display correct grouped data rows when grouped by a column - group1', async () => {
            await new SummaryPage().gridUK.expandGroups('Bend');
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(1);
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.ItemType)).toEqual(Object.values(UKGroupedByItemTypeDBItem1).slice(0, 14));
            await new SummaryPage().gridUK.collapseGroups('Bend');
        })

        it('should display correct column values for group header row when grouped by "Item Type" - group2', async () => {
            expect(await new SummaryPage().gridUK.getCellValuesForGroupHeaderRow('Elbow')).toEqual(
                ['', '', UKGroupedByItemTypeCustomItem1.ItemType, UKGroupedByItemTypeCustomItem1.TotalPrice, UKGroupedByItemTypeCustomItem1.TotalLabor]);
        })

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridUK.expandGroups('Elbow');
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(1);
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.ItemType)).toEqual(Object.values(UKGroupedByItemTypeCustomItem1).slice(0, 14));
            await new SummaryPage().gridUK.collapseGroups('Elbow');
        })

        it('should display correct column values for group header row when grouped by "Item Type" - group3', async () => {
            expect(await new SummaryPage().gridUK.getCellValuesForGroupHeaderRow('Pipe')).toEqual(
                ['', '', UKGroupedByItemTypeDBItem2.ItemType, '138.88', '16.800']);
        })

        it('should display correct grouped data rows when grouped by a column - group2', async () => {
            await new SummaryPage().gridUK.expandGroups('Pipe');
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.ItemType)).toEqual(Object.values(UKGroupedByItemTypeCustomItem2).slice(0, 14));
            expect(await new SummaryPage().gridUK.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.ItemType)).toEqual(Object.values(UKGroupedByItemTypeDBItem2).slice(0, 14));
            await new SummaryPage().gridUK.expandGroups('Pipe');
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('£326.58');
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('26.800');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff, Summary and grouping items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'GroupingSummaryTests', 'GroupingSummaryTests');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel 4 x Beam Clamp + Bolt + Washer', '2.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, 'BH-502', '10.00');
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.Supplier);
            await browser.sleep(3000);
        })

        it('should display correct number of group header rows when grouped by a column', async () => {
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllGroupHeaderRows()).toEqual(1);
        })

        it('should display correct column values for group header row when grouped by "Supplier"', async () => {
            expect(await new SummaryPage().gridUSElectrical.getCellValuesForGroupHeaderRow('')).toEqual(
                ['', '', '', '395.24', '3.304']);
        })

        it('should display correct grouped data rows when grouped by a column', async () => {
            await new SummaryPage().gridUSElectrical.expandGroups('');
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(4);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem1);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem2);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(3, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem3);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForGroupedRow(4, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem4);
            await new SummaryPage().gridUSElectrical.collapseGroups('');
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$395.24');
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('3.304');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Mechanical Company - Full screen takeoff, Summary and grouping items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'GroupingSummaryTests', 'GroupingSummaryTests');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, 'Fourth Bend SocketxSocket', '10.00', undefined, '2');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, 'DI C153 Reducer MJxLEB', '10.00', undefined, '8x4');
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await new AddGroupingContainerPage().groupByColumn(SummaryGroupByColumns.Supplier);
            await browser.sleep(3000);
        })

        it('should display correct number of group header rows when grouped by a column', async () => {
            expect(await new SummaryPage().gridUSMechanical.getNumberOfAllGroupHeaderRows()).toEqual(1);
        })

        it('should display correct column values for group header row when grouped by "Supplier"', async () => {
            expect(await new SummaryPage().gridUSMechanical.getCellValuesForGroupHeaderRow('')).toEqual(
                ['', '', '', '1,761.90', '24.825']);
        })

        it('should display correct grouped data rows when grouped by a column', async () => {
            await new SummaryPage().gridUSMechanical.expandGroups('');
            expect(await new SummaryPage().gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
            // For US Mechanical from Building Data
            expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(1, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem5);
            expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForGroupedRow(2, SummaryGroupByColumns.Supplier)).toEqual(AssembliesTest1Data.GroupedBySupplierSummaryItem6);
            await new SummaryPage().gridUSMechanical.collapseGroups('');
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$1,761.90');
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('24.825');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})