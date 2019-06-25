import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { verifyNumberOfDisplayedRows, verifyDataForRolledUpDataRow } from "../../../common_e2e_files/utils/duplicate-array-items-using-data-helper.util";
import { deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";

describe('Priced Items - Roll up same items tests', () => {
    const estimateName = generateUniqueName('PricedItemsRollUpSameItemsTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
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

    it('Test 1 - ensure that correct number of rows are displayed', () => {
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(verifyNumberOfDisplayedRows());
    })

    it('Test 2 - ensure that data rows are correct', async () => {
        pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(14);
        const cellValuesForRowUsingData = await verifyDataForRolledUpDataRow('Elbow', 'PC607 90 Elbow PxP', '1');
        expect(cellValuesForRow).toEqual(cellValuesForRowUsingData);
    })
})