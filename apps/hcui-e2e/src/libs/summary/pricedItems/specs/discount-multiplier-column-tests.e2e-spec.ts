import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Discount Multiplier Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsDiscountMultiplierColumnTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that "Discount Multiplier" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that new value can be entered for "Discount Multiplier"', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.000');
        pricedItemsPage.clickOutsideOfGridCell();

        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual(formatNumber(takeoffData[1].changedDiscountMultiplier,'en-US','1.3-3'));
        })
    })

    it('Test 3 - ensure that an error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '-1.000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that correct error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number greater than or equal to 0');
        })
    })

    it('Test 5 - ensure that "Discount Multiplier" edit can be cancelled when set to -1', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual(formatNumber(takeoffData[1].changedDiscountMultiplier,'en-US','1.3-3'));
        })
    })
});