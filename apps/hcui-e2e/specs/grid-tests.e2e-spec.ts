import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";

describe('Priced Items - Grid Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGridTests');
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

    it('Test 1 - ensure that only one header row is displayed', () => {
        expect(pricedItemsPage.getNumberOfRowsInHeadersTable()).toEqual(1);
    })

    it('Test 2 - ensure that correct number of rows are displayed in priced items data table', () => {
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(25);
    })

    it('Test 3 - ensure that correct number of columns are  displayed in priced items table', () => {
        expect(pricedItemsPage.getNumberOfColumnsInGrid()).toEqual(12);
    })

    it('Test 4 - ensure that all header texts are correct', () => {
        pricedItemsPage.getColumnHeadersInGrid().then((headerText) => {
            expect(headerText).toEqual(['',
                'Item Type',
                'Item Description',
                'Size',
                'Manufacturer',
                'Quantity',
                'Price ($)',
                'Discount\nMultiplier',
                'Net\nPrice ($)',
                'Labor\n(hrs)',
                'Total\nPrice ($)',
                'Total\nLabor (hrs)'])
        })
    })

    it('Test 5 - ensure that correct row is selected when select row is checked', async () => {
        await pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
                , false, false, false, false]
        );
    })

    it('Test 6 - ensure that all rows are selected when select all rows is checked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true
                , true, true, true, true]
        );
    })

    it('Test 7 - ensure that all rows are de-selected when select all rows is unchecked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
                , false, false, false, false]
        );
    })
});