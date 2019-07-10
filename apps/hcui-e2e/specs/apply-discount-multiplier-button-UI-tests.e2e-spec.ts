import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";

describe('Priced Items - Apply discount multiplier button Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierButtonTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            //'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            '../../../common_e2e_files/pdfs/' + fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that apply discount multiplier button is not displayed by default', () => {
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 2 - ensure that apply discount multiplier button is displayed when a row is selected', async() => {
        await pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that apply discount multiplier button text is correct when a row is selected', () => {
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 1 item(s)');
    })

    it('Test 4 - ensure that apply discount multiplier button is not displayed when no row is selected', () => {
        pricedItemsPage.unselectRows(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 5 - ensure that apply discount multiplier button text is correct when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 30 item(s)');
    })

    it('Test 6 - ensure that apply discount multiplier button text is correct when a row is unselected', () => {
        pricedItemsPage.unselectRows(3);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 29 item(s)');
    })

    it('Test 7 - ensure that apply discount multiplier button is not displayed when all rows are unselected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.unselectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 8 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    });

    it('Test 9 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped and some rows are unselected', () => {
        pricedItemsPage.expandGroup("Chilled Water (Return)");
        pricedItemsPage.unselectRows(0, 1, 2, 3, 4, 5)
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 24 item(s)");
    })

    it('Test 10 - ensure that apply discount multiplier button text is correct when all rows are selected and items are ungrouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
        pricedItemsPage.unselectAllRows();
    })

    it('Test 11 - ensure that apply discount multiplier button text is correct when items are grouped and all rows are selected', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    })

    it('Test 12 - ensure that apply discount multiplier is not displayed when none of the rows are selected when groups are grouped', () => {
        pricedItemsPage.unselectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })
})