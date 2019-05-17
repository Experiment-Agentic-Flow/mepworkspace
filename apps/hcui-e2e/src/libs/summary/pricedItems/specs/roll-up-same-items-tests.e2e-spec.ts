import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../pages/priced-items.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { verifyNumberOfDisplayedRows, verifyDataForRolledUpDataRow } from "../utils/duplicate-array-items-using-data-helper.util";

describe('Priced Items - Roll up same items tests', () => {
    const estimateName = generateUniqueName('PricedItemsRollUpSameItemsTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async () => {
        // await seeder.login(
        //     process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        // await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        // await seeder.seedData(
        //     estimateName,
        //     '0000001',
        //     'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
        //     takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of rows are displayed', () => {
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(verifyNumberOfDisplayedRows());
    })

<<<<<<< Updated upstream
    it('Test 2 - ensure that data rows are correct', async () => {
        pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(14);
        const cellValuesForRowUsingData = await verifyDataForRolledUpDataRow('Elbow', 'PC607 90 Elbow PxP', '1');
        expect(cellValuesForRow).toEqual(cellValuesForRowUsingData);
=======
    fit('Test 2 - ensure that data rows are correct',async () => {
        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        console.log(noOfRows);
        for(let rowIndex = 0; rowIndex <= noOfRows-1; rowIndex++){
            const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(rowIndex);
            console.log(cellValuesForRow);
            const cellValuesForRowUsingData = await verifyDataForRolledUpDataRow(rowIndex);
            console.log(cellValuesForRowUsingData);
            expect(cellValuesForRow).toEqual(cellValuesForRowUsingData);
        }        
>>>>>>> Stashed changes
    })
})