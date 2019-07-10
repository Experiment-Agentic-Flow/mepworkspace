import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { calculateDiscountMultiplierForRows } from "../../../common_e2e_files/utils/discount-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsNetPriceChanged } from "../../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";

describe('Priced Items - Changing Net Price Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('pricedItemsChangingNetPriceTests');

    beforeAll(async() => {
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
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is calculated correctly when net price is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual(calculateDiscountMultiplierForRows(99.99, 0)[0]);
        })
    })

    it('Test 2 - ensure that total price is correct after net price is changed', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual(calculateTotalPriceForRowsNetPriceChanged(0)[0])
        })
    })

    it('Test 3 - ensure that discount multiplier is rounded up to nearest value when net price is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '269.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual(calculateDiscountMultiplierForRows(269.99, 0)[0]);
        })
    })

    it('Test 4 - ensure that discount multiplier is 0 when net price is 0', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '0');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discount) => {
            expect(discount).toEqual(calculateDiscountMultiplierForRows(0.00, 0)[0]);
        })
    })

    it('Test 5 - ensure that total Price is 0 when net price is 0', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual(calculateTotalPriceForRowsNetPriceChanged(0)[0]);
        })
    })

    it('Test 6 - ensure that net price can be changed and total price is correct when discount multiplier is blank', () => {
        pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.NetPrice, '99.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(5, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual(calculateTotalPriceForRowsNetPriceChanged(5)[0]);
        })
    })

})