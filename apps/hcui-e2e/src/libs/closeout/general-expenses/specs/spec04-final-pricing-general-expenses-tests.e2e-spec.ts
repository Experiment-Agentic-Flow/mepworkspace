import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutGeneralExpensesPage, GEGridColumns, GEUSGridColumns } from "../pages/closeout-general-expenses.page";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";
import { CloseoutFinalPricingPage } from "../../final-pricing/pages/final-pricing.page";

describe('Spec04 - General Expenses Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('GeneralExpensesFinalPricingTests');
    const closeoutPage = new CloseoutPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
    let totalGeneralExpensesCost;

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToCloseoutPage();
                await closeoutPage.clickGeneralExpensesTab();
                await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData3.Description,
                    generalExpensesData.UKData3.Quantity,
                    generalExpensesData.UKData3.Cost,
                    generalExpensesData.UKData3.Markup);
                await browser.sleep(1000);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToCloseoutPage();
                await closeoutPage.clickGeneralExpensesTab();
                await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData3.Description,
                    generalExpensesData.USData3.Quantity,
                    generalExpensesData.USData3.Cost,
                    generalExpensesData.USData3.Tax,
                    generalExpensesData.USData3.Overhead,
                    generalExpensesData.USData3.Markup);
                await browser.sleep(1000);
                break;
        }
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 Ensure General Expenses Subtotal and Total in Final Pricing adding new expense but without any changes in Adjustments', async () => {
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(totalGeneralExpensesCost);
    });

    it('Test02 Ensure General Expenses Subtotal and Total in Final Pricing after editing Quantity and Cost but without any changes in Adjustments', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        await closeoutGeneralExpensesPage.grid.enterNewVaueInMultipleGridCells(3,
            [GEGridColumns.Quantity, GEGridColumns.Cost],
            ['7', '700']);
        expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.SubTotal)).toEqual('4,900.00');
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(totalGeneralExpensesCost);
    });

    it('Test03 Ensure General Expenses Subtotal and Total in Final Pricing with some changes in Adjustments', async () => {
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(10);
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '7,007.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '9,249.24');
                break;
        }
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(0);
    });

    it('Test04 Ensure General Expenses Subtotal and Total in Final Pricing after deleting an expense but without any changes in Adjustments', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        await closeoutGeneralExpensesPage.grid.deleteRow(3);
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '0.00');
        expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '0.00');
    });

    it('Test05 Ensure General Expenses Subtotal and Total in Final Pricing after deleting an expense but with some changes in Adjustments', async () => {
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(1);
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '0.00');
        expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '0.00');
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(0);
    });

    it('Test06 Ensure General Expenses Subtotal and Total in Final Pricing with some changes in Adjustments after adding another expense', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData4.Description,
                    generalExpensesData.UKData4.Quantity,
                    generalExpensesData.UKData4.Cost,
                    generalExpensesData.UKData4.Markup);
                await browser.sleep(1000);
                break;
            case 'US':
                await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData4.Description,
                    generalExpensesData.USData4.Quantity,
                    generalExpensesData.USData4.Cost,
                    generalExpensesData.USData4.Tax,
                    generalExpensesData.USData4.Overhead,
                    generalExpensesData.USData4.Markup);
                await browser.sleep(1000);
                break;
        }
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(10);
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '2,420.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '3,775.20');
                break;
        }
    });

    it('Test07 Ensure General Expenses Subtotal and Total in Final Pricing after editing Tax, Overhead and Markup but with some changes in Adjustments', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutGeneralExpensesPage.grid.enterNewVaueInMultipleGridCells(3,
                    [GEGridColumns.Markup],
                    ['40']);
                break;
            case 'US':
                await closeoutGeneralExpensesPage.grid.enterNewVaueInMultipleGridCells(3,
                    [GEUSGridColumns.Tax, GEUSGridColumns.Overhead, GEUSGridColumns.Markup],
                    ['20', '30', '40']);
                break;
        }
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '3,080.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '4,804.80');
                break;
        }
    });

    it('Test08 Ensure General Expenses Subtotal and Total in Final Pricing after editing Adjustments', async () => {
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(20);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '2,800.00');
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '3,360.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '4,368.00');
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '5,241.60');
                break;
        }
    });

    it('Test09 Ensure General Expenses Subtotal and Total in Final Pricing after deleting Adjustments', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(0);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '2,800.00');
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '2,800.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(browser.params.login.currency + '4,368.00');
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '4,368.00');
                break;
        }
    });

    it('Test 10 Ensure General Expenses View Link takes us to General Expenses Tab', async () => {
        await closeoutFinalPricingPage.clickGeneralExpensesViewLink();
        await expect(closeoutGeneralExpensesPage.isAddGeneralExpensesButtonDisplayed()).toBeTruthy();
        await expect(closeoutGeneralExpensesPage.isSubcontractorsButtonDisplayed()).toBeTruthy();
        await expect(closeoutGeneralExpensesPage.getSubcontractorButtonText()).toEqual('Sub-contractors');
        await closeoutPage.clickFinalPricingTab();
    });
});