import { browser, protractor } from 'protractor/built';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from '../../../../common/handlers/name-handler';
import { estimateUK, estimateSwissGerman, estimateUS } from '../../../../common/data-setup/estimates/create-estimate.data';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { DrawingsPage } from "../../../../page-models/estimates/estimate-setup/drawings.page";
import { SearchItemHelper } from "../../../../common/helpers/estimates/takeoff/search-item.helper";
import { TakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page";
import { EstimateTakeoffPage } from '../../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { CreateCustomItemHelper } from '../../../../common/helpers/estimates/takeoff/create-custom-item.helper';
import { SwissCustomItem1, UKCustomItem1, USCustomItem1, SwissCustomItemTakeoff1, UKCustomItemTakeoff1, USCustomItemTakeoff1, USMechCustomItem1 } from '../../../../common/data-setup/estimates/takeoff/custom-item.data';
import { SearchItemUK, SearchItemCH, SearchItemUSElectrical, SearchItemUSMechanical } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { EventHandler } from "../../../../common/handlers/event-handler";
import { AuditTrailGridUKColumns, AuditTrailGridSwissColumns, AuditTrailGridUSElectricalColumns, AuditTrailGridUSMechanicalColumns } from '../../../../page-models/estimates/takeoff/audit-trail/audit-trail-grid.columns';
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";
import { SummaryGridUKColumns, SummaryGridSwissColumns, SummaryGridUSElectricalColumns, SummaryGridUSMechanicalColumns } from '../../../../page-models/estimates/summary/summary-grid.columns';
import { AuditTrailTest2Data } from "../../../../common/data-setup/estimates/takeoff/audit-trail.data";

describe('Audit Trail in Full Screen Takeoff', () => {

    const _headerPage = new HeaderPage();
    const _navigationHelper = new NavigationHelper();
    const _nameHandler = new NameHandler();
    const _customerHelper = new CustomerHelper();
    const _estimatesHelper = new EstimatesHelper();
    const _drawingsPage = new DrawingsPage();
    const _searchItemHelper = new SearchItemHelper();
    const _takeoffItemSliderPage = new TakeoffItemSliderPage();
    const _estimateTakeoffPage = new EstimateTakeoffPage();
    const _createCustomItemHelper = new CreateCustomItemHelper();
    const _auditTrailPage = new AuditTrailPage();
    const _companySettingsHelper = new CompanySettingsHelper();
    const _eventHandler = new EventHandler();
    const _summaryPage = new SummaryPage();

    beforeAll(async () => {
        if (!(await _headerPage.IsUserSettingsDisplayed())) {
            await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
        } else {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
        }
    });

    describe('Swiss Company - Full screen takeoff - Audit Trail page Tests', () => {
        const testEstimate = _nameHandler.generateUniqueName(estimateSwissGerman, 'Swiss - AuditTrailTests', 'AuditTrailId');
        beforeAll(async () => {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
            await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
            await browser.sleep(2500);
            await _estimatesHelper.createNewEstimate(testEstimate);
            await _drawingsPage.ClickContinueWithoutDrawingsLink();
            await _estimateTakeoffPage.clickSearchButton();
            await _searchItemHelper.SearchAndAddTakeoffItem(SearchItemCH.CatalogNumber, 1, SearchItemCH.Quantity);
            await _takeoffItemSliderPage.ClickCommitButton();
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickCustomItemButton();
            await _createCustomItemHelper.createAndTakeoffCustomItem(SwissCustomItem1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.gridSwiss.clickSpecificRow(1);
            await _createCustomItemHelper.takeoffItem(SwissCustomItemTakeoff1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickAuditTrailButton();
        });

        it('Ensure the number of rows in audit trail page', async () => {
            expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(3);
        });

        it('Ensure updating the quantity', async () => {
            await _auditTrailPage.gridSwiss.enterNewValueInGridCell(1, AuditTrailGridSwissColumns.Quantity, '7.00', protractor.Key.ENTER);
            await browser.sleep(3000);
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem1Swiss);
        });

        /*xit('Ensure Discount Multiplier and Net Price in audit trail grid updating discount multiplier in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(2000);
            await _summaryPage.gridSwiss.enterNewValueInGridCell(2, SummaryGridSwissColumns.DiscountMultiplier, '3.000', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem2);
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem3);
        });

        xit('Ensure Discount Multiplier and Net Price in audit trail grid updating Net Price in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridSwiss.enterNewValueInGridCell(2, SummaryGridSwissColumns.NetPrice, '50.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem4);
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem5);
        });

        xit('Ensure Total Labour in audit trail grid updating labour in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridSwiss.enterNewValueInGridCell(2, SummaryGridSwissColumns.Labor, '7.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem6);
            expect(await _auditTrailPage.gridSwiss.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem7);
        });*/

        it('Ensure ability to delete added item from audit trail', async () => {
            await _auditTrailPage.deleteItem(3);
            expect(await _auditTrailPage.gridSwiss.getNumberOfAllDataRows()).toEqual(2);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(1);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _estimateTakeoffPage.clickAuditTrailButton();
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridSwiss.getNumberOfAllDataRows()).toEqual(0);
        });
        afterAll(async () => {
            await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('UK Company - Full screen takeoff - Audit Trail page Tests', () => {
        const testEstimate = _nameHandler.generateUniqueName(estimateUK, 'UK - AuditTrailTests', 'AuditTrailId');
        beforeAll(async () => {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
            await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
            await browser.sleep(2500);
            await _estimatesHelper.createNewEstimate(testEstimate);
            await _drawingsPage.ClickContinueWithoutDrawingsLink();
            await _estimateTakeoffPage.clickSearchButton();
            await _searchItemHelper.SearchAndAddTakeoffItem(SearchItemUK.CatalogNumber, 1, SearchItemUK.Quantity);
            await _takeoffItemSliderPage.ClickCommitButton();
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickCustomItemButton();
            await _createCustomItemHelper.createAndTakeoffCustomItem(UKCustomItem1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.gridUK.clickSpecificRow(1);
            await _createCustomItemHelper.takeoffItem(UKCustomItemTakeoff1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickAuditTrailButton();
        });

        it('Ensure the number of rows in audit trail page', async () => {
            expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(3);
        });

        it('Ensure updating the quantity', async () => {
            await _auditTrailPage.gridUK.enterNewValueInGridCell(1, AuditTrailGridUKColumns.Quantity, '7.00', protractor.Key.ENTER);
            await browser.sleep(3000);
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem1UK);
        });

        /*xit('Ensure Discount Multiplier and Net Price in audit trail grid updating discount multiplier in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(2000);
            await _summaryPage.gridUK.enterNewValueInGridCell(2, SummaryGridUKColumns.DiscountMultiplier, '3.000', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem2);
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem3);
        });

        xit('Ensure Discount Multiplier and Net Price in audit trail grid updating Net Price in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUK.enterNewValueInGridCell(2, SummaryGridUKColumns.NetPrice, '50.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem4);
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem5);
        });

        xit('Ensure Total Labour in audit trail grid updating labour in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUK.enterNewValueInGridCell(2, SummaryGridUKColumns.Labor, '7.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem6);
            expect(await _auditTrailPage.gridUK.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem7);
        });*/

        it('Ensure ability to delete added item from audit trail', async () => {
            await _auditTrailPage.deleteItem(3);
            expect(await _auditTrailPage.gridUK.getNumberOfAllDataRows()).toEqual(2);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(1);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _estimateTakeoffPage.clickAuditTrailButton();
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUK.getNumberOfAllDataRows()).toEqual(0);
        });
        afterAll(async () => {
            await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('US Electrical Company - Full screen takeoff - Audit Trail page Tests', () => {
        const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'USElectrical - AuditTrailTests', 'AuditTrailId');
        beforeAll(async () => {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
            await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
            await browser.sleep(2500);
            await _estimatesHelper.createNewEstimate(testEstimate);
            await _drawingsPage.ClickContinueWithoutDrawingsLink();
            await _estimateTakeoffPage.clickSearchButton();
            await _searchItemHelper.SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);
            await _takeoffItemSliderPage.ClickCommitButton();
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickCustomItemButton();
            await _createCustomItemHelper.createAndTakeoffCustomItem(USCustomItem1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.gridUSElectrical.clickSpecificRow(1);
            await _createCustomItemHelper.takeoffItem(USCustomItemTakeoff1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickAuditTrailButton();
        });

        it('Ensure the number of rows in audit trail page', async () => {
            expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(3);
        });

        it('Ensure updating the quantity', async () => {
            await _auditTrailPage.gridUSElectrical.enterNewValueInGridCell(1, AuditTrailGridUSElectricalColumns.Quantity, '7.00', protractor.Key.ENTER);
            await browser.sleep(3000);
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem1US);
        });

        /*xit('Ensure Discount Multiplier and Net Price in audit trail grid updating discount multiplier in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(2000);
            await _summaryPage.gridUSElectrical.enterNewValueInGridCell(2, SummaryGridUSElectricalColumns.DiscountMultiplier, '3.000', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem2);
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem3);
        });

        xit('Ensure Discount Multiplier and Net Price in audit trail grid updating Net Price in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUSElectrical.enterNewValueInGridCell(2, SummaryGridUSElectricalColumns.NetPrice, '50.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem4);
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem5);
        });

        xit('Ensure Total Labour in audit trail grid updating labour in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUSElectrical.enterNewValueInGridCell(2, SummaryGridUSElectricalColumns.Labor, '7.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem6);
            expect(await _auditTrailPage.gridUSElectrical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem7);
        });*/

        it('Ensure ability to delete added item from audit trail', async () => {
            await _auditTrailPage.deleteItem(3);
            expect(await _auditTrailPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _estimateTakeoffPage.clickAuditTrailButton();
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUSElectrical.getNumberOfAllDataRows()).toEqual(0);
        });
        afterAll(async () => {
            await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
        });
    }); 

    describe('US Mechanical Company - Full screen takeoff - Audit Trail page Tests', () => {
        const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'USMechanical - AuditTrailTests', 'AuditTrailId');
        beforeAll(async () => {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
            await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
            await browser.sleep(2500);
            await _estimatesHelper.createNewEstimate(testEstimate);
            await _drawingsPage.ClickContinueWithoutDrawingsLink();
            await _estimateTakeoffPage.clickSearchButton();
            await _searchItemHelper.SearchAndAddTakeoffItem(SearchItemUSMechanical.ItemDescription, 1, SearchItemUSMechanical.Quantity, undefined, SearchItemUSMechanical.Size);
            await _takeoffItemSliderPage.ClickCommitButton();
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickCustomItemButton();
            await _createCustomItemHelper.createAndTakeoffCustomItem(USMechCustomItem1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.gridUSMechanical.clickSpecificRow(1);
            await _createCustomItemHelper.takeoffItem(USCustomItemTakeoff1);
            await browser.sleep(5000);
            await _estimateTakeoffPage.clickAuditTrailButton();
        });

        it('Ensure the number of rows in audit trail page', async () => {
            expect(await _auditTrailPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(3);
        });

        it('Ensure updating the quantity', async () => {
            await _auditTrailPage.gridUSMechanical.enterNewValueInGridCell(1, AuditTrailGridUSMechanicalColumns.Quantity, '7.00', protractor.Key.ENTER);
            await browser.sleep(3000);
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem1US);
        });

        xit('Ensure Discount Multiplier and Net Price in audit trail grid updating discount multiplier in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(2000);
            await _summaryPage.gridUSMechanical.enterNewValueInGridCell(2, SummaryGridUSMechanicalColumns.DiscountMultiplier, '3.000', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem2);
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem3);
        });

        xit('Ensure Discount Multiplier and Net Price in audit trail grid updating Net Price in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUSMechanical.enterNewValueInGridCell(2, SummaryGridUSMechanicalColumns.NetPrice, '50.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem4);
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem5);
        });

        xit('Ensure Total Labour in audit trail grid updating labour in summary', async () => {
            await _estimateTakeoffPage.clickNextSummaryButton();
            await browser.sleep(5000);
            await _summaryPage.gridUSMechanical.enterNewValueInGridCell(2, SummaryGridUSMechanicalColumns.Labor, '7.00', protractor.Key.ENTER);
            await browser.sleep(2000);
            await _navigationHelper.DirectlyTo(PagesResources.EstimateTakeoff);
            await _estimateTakeoffPage.clickAuditTrailButton();
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest2Data.AuditTrailTestItem6);
            expect(await _auditTrailPage.gridUSMechanical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest2Data.AuditTrailTestItem7);
        });

        it('Ensure ability to delete added item from audit trail', async () => {
            await _auditTrailPage.deleteItem(3);
            expect(await _auditTrailPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(1);
        });
        it('Ensure deleting custom item with different quantity details still exists in the custom item grid', async () => {
            await _estimateTakeoffPage.clickAuditTrailButton();
            await _auditTrailPage.deleteItem(1);
            await _estimateTakeoffPage.clickCustomItemButton();
            await browser.sleep(2000);
            expect(await _estimateTakeoffPage.gridUSMechanical.getNumberOfAllDataRows()).toEqual(0);
        });
        afterAll(async () => {
            await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
        });
    });
});
