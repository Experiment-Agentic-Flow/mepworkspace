import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { calculateNetPriceForRows, calculateNetPriceForAllRows } from "../../../common_e2e_files/utils/net-price-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsDiscountChanged, calculateTotalPriceForAllRows } from "../../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";
import { getDiscountMultiplierForAllRows } from "../../../common_e2e_files/utils/discount-calculations-using-data-helper.util";

describe('Priced Items - Apply discount multiplier calculation Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();

    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierCalculationTests');
    const fileName = 'E1.1 - Trimble WCO.pdf';

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple rows are selected', async () => {
        await pricedItemsPage.selectRows(0, 1, 16, 17);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        await pricedItemsPage.enterNewDiscountMultiplier(9.000);
        await pricedItemsPage.clickChangeDiscountMultiplierButton();

        const cellValues = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 16, 17);
        expect(cellValues).toEqual(['9.000', '9.000', '9.000', '']);
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied', async () => {
        const cellValues = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 16, 17);
        expect(cellValues).toEqual(calculateNetPriceForRows(0, 1, 16, 17));
    })

    it('Test 3 - ensure that total price is correct after new discount mutiplier is applied', async () => {
        const cellValues = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 16, 17);
        expect(cellValues).toEqual(calculateTotalPriceForRowsDiscountChanged(0, 1, 16, 17))
    })

    it('Test 4 - ensure that discount multiplier is applied correctly when all rows are selected', async () => {
        await pricedItemsPage.selectAllRows();
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        await pricedItemsPage.enterNewDiscountMultiplier(9.000);
        await pricedItemsPage.clickChangeDiscountMultiplierButton();
        const cellValues = await pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.DiscountMultiplier);
        expect(cellValues).toEqual(getDiscountMultiplierForAllRows(9.00, 30))

    })

    it('Test 5 - ensure that net price is correct after new discount mutiplier is applied to all rows', async () => {
        const cellValues = await pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.NetPrice);
        expect(cellValues).toEqual(calculateNetPriceForAllRows(9.00, 30));
    })


    it('Test 6 - ensure that total price is correct after new discount mutiplier is applied to all rows', async () => {
        const cellValues = await pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.TotalPrice);
        expect(cellValues).toEqual(calculateTotalPriceForAllRows(9.000, 30));
    })
})