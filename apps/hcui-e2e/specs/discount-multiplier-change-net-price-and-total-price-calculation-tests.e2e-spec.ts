import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { browser } from "protractor";
import { calculateNetPriceForRows } from "../../../common_e2e_files/utils/net-price-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsDiscountChanged } from "../../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";

describe('Priced Items - Changing Discount Multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('pricedItemsChangingDiscountMultiplierTests');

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

    it('Test 1 - ensure that net price is calculated correctly when discount multiplier is changed', async () => {
        pricedItemsPage.enterNewValueInGridCell(29, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        const netPrice = await pricedItemsPage.getRequiredCellValue(29, PricedItemsGridColumns.NetPrice);
        expect(netPrice).toEqual(calculateNetPriceForRows(29)[0]);
    })

    it('Test 2 - ensure that total price is correct after discount multiplier is changed', async () => {
        const totalPrice = await pricedItemsPage.getRequiredCellValue(29, PricedItemsGridColumns.TotalPrice);
        expect(totalPrice).toEqual(calculateTotalPriceForRowsDiscountChanged(29)[0])
    })

    it('Test 3 - ensure that net price is rounded up to nearest value when discount multiplier is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(25, PricedItemsGridColumns.DiscountMultiplier, '99.966');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(25, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(calculateNetPriceForRows(25)[0]);
        })
    })

    it('Test 4 - ensure that net price is 0 when discount multiplier is changed to 0', () => {
        pricedItemsPage.enterNewValueInGridCell(20, PricedItemsGridColumns.DiscountMultiplier, '0.000');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(20, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(calculateNetPriceForRows(20)[0]);
        })
    })
})