import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { calculateNetPriceForRows, calculateNetPriceForAllRows } from "../utils/net-price-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsDiscountChanged, calculateTotalPriceForAllRows } from "../utils/total-price-calculations-using-data-helper.util";
import { getDiscountMultiplierForAllRows } from "../utils/discount-calculations-using-data-helper.util";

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

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();

    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple rows are selected', () => {
        pricedItemsPage.selectRows(0, 1, 16, 17);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();

        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 16, 17).then((cellValues) => {
            expect(cellValues).toEqual(['9.000', '9.000', '9.000', '']);
        })
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 16, 17).then((cellValues) => {
            expect(cellValues).toEqual(calculateNetPriceForRows(0, 1, 16, 17));
        })
    })

    it('Test 3 - ensure that total price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 16, 17).then((cellValues) => {
            expect(cellValues).toEqual(calculateTotalPriceForRowsDiscountChanged(0, 1, 16, 17))
        })
    })

    it('Test 4 - ensure that discount multiplier is applied correctly when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.DiscountMultiplier).then((cellValues) => {
            expect(cellValues).toEqual(getDiscountMultiplierForAllRows(9.00, 30))
        })
    })

    it('Test 5 - ensure that net price is correct after new discount mutiplier is applied to all rows', () => {
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.NetPrice).then((cellValues) => {
            expect(cellValues).toEqual(calculateNetPriceForAllRows(9.00, 30));
        })
    })


    it('Test 6 - ensure that total price is correct after new discount mutiplier is applied to all rows', () => {
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.TotalPrice).then((cellValues) => {
            expect(cellValues).toEqual(calculateTotalPriceForAllRows(9.000, 30));
        })
    })
})