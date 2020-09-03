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

describe('Spec03 - Delete General Expenses Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('DeleteGeneralExpensesFinalPricingTests');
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
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(10);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 Ensure General Expenses Subtotal and Total in Final Pricing after deleting Adjustments', async () => {
        await closeoutPage.clickGeneralExpensesTab();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterGeneralExpensesAdjustment(0);
        expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toEqual(totalGeneralExpensesCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(totalGeneralExpensesCost);
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toEqual(totalGeneralExpensesCost);
                break;
        }
    });

    it('Test 02 Ensure General Expenses View Link takes us to General Expenses Tab', async () => {
        await closeoutFinalPricingPage.clickGeneralExpensesViewLink();
        await expect(closeoutGeneralExpensesPage.isAddGeneralExpensesButtonDisplayed()).toBeTruthy();
        await expect(closeoutGeneralExpensesPage.isSubcontractorsButtonDisplayed()).toBeTruthy();
        await expect(closeoutGeneralExpensesPage.getSubcontractorButtonText()).toEqual('Sub-contractors');
        await closeoutPage.clickFinalPricingTab();
    });
});