import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser, ExpectedConditions } from "protractor";

describe('Ungrouped Priced Items - Grid Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            takeoffData);
        
        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that only one header row is displayed', () => {
        expect(pricedItemsPage.getNumberOfRowsInHeadersTable()).toEqual(1);
    })

    it('Test02 - ensure that correct number of rows are displayed in priced items data table', () => {
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(25);
    })

    it('Test03 - ensure that correct number of columns are  displayed in priced items table', () => {
        expect(pricedItemsPage.getNumberOfColumnsInGrid()).toEqual(12);
    })

    it('Test04 - ensure that all header texts are correct', () => {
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

    it('Test05 - ensure that correct row is selected when select row is checked', async () => {
        await pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
                , false, false, false, false]
        );
    })

    it('Test06 - ensure that all rows are selected when select all rows is checked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true
                , true, true, true, true]
        );
    })

    it('Test07 - ensure that all rows are de-selected when select all rows is unchecked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
                , false, false, false, false]
        );
    })
});