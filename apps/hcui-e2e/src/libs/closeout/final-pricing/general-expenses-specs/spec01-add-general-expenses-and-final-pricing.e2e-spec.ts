import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { browser } from "protractor";
import { CloseoutGeneralExpensesPage, GEGridColumns, GEUSGridColumns } from "../../../closeout/general-expenses/pages/closeout-general-expenses.page";
import { generalExpensesData } from "../../../closeout/general-expenses/test-data/general-expenses-grid-data";
import { CloseoutFinalPricingPage } from "../../final-pricing/pages/final-pricing.page";
import { addGeneralExpenses } from "../../../closeout/general-expenses/utils/add-general-expenses-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec01 - Add General Expenses Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddGeneralExpensesFinalPricingTests');
    const closeoutPage = new CloseoutPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    let totalGeneralExpensesCost;

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
                await addGeneralExpenses(generalExpensesData.UKData3);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
                await addGeneralExpenses(generalExpensesData.USData3);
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
});