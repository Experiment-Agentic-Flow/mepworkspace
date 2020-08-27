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

describe('Spec02 - Edit General Expenses Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EditGeneralExpensesFinalPricingTests');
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
                await addGeneralExpenses(generalExpensesData.UKData4);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
                await addGeneralExpenses(generalExpensesData.USData4);
                break;
        }
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 Ensure General Expenses Subtotal and Total in Final Pricing with some changes in Adjustments after adding another expense', async () => {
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

    it('Test02 Ensure General Expenses Subtotal and Total in Final Pricing after editing Tax, Overhead and Markup but with some changes in Adjustments', async () => {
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

    it('Test03 Ensure General Expenses Subtotal and Total in Final Pricing after editing Adjustments', async () => {
        await closeoutFinalPricingPage.clickGeneralExpensesViewLink();
        totalGeneralExpensesCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(20);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '3,360.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(browser.params.login.currency + '5,241.60');
                break;
        }
    });
});