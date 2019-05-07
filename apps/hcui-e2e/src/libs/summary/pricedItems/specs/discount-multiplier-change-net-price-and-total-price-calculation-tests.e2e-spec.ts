import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../utils/seed-data.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { calculateNetPriceForRows, calculateTotalPriceForRowsDiscountChanged } from "../utils/calculations-using-data-helper.util";

describe('Priced Items - Changing Discount Multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('pricedItemsChangingDiscountMultiplierTests');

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
        deleteAllEstimates();
    })

    it('Test 1 - ensure that net price is calculated correctly when discount multiplier is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(calculateNetPriceForRows(9.99, 0)[0]);
        })
    })

    it('Test 2 - ensure that total price is correct after discount multiplier is changed', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual(calculateTotalPriceForRowsDiscountChanged(9.99, 0)[0])
        })
    })

    it('Test 3 - ensure that net price is rounded up to nearest value when discount multiplier is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '99.966');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(calculateNetPriceForRows(99.966, 0)[0]);
        })
    })

    it('Test 4 - ensure that net price is 0 when discount multiplier is changed to 0', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '0.000');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(calculateNetPriceForRows(0.000, 0)[0]);
        })
    })
})