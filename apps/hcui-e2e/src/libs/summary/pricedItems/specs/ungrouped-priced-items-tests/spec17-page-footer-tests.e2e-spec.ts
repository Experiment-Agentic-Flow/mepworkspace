import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Summary page footer Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('PricedItemsPageFooterTests');

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            takeoffData.slice(0, 4));

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that correct message is displayed in footer', async () => {
        await pricedItemsPage.selectRows(0, 1);
        const footerText = await pricedItemsPage.footerMessage.getText();
        expect(footerText).toEqual('2 item(s) selected');
    });

    it('Test 2 - ensure that "deselect all" deselcts all selected rows', () => {
        pricedItemsPage.deselectAll.click();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false]
        );
    });

    // it('Test 3 - ensure that back link on priced items page takes to takeoff page', () => {
    //     pricedItemsPage.backLink.click();
    //     expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    //     browser.sleep(5000);
    //     takeoffPage.clickMenuButton();
    //     takeoffPage.clickSummaryLink();
    // })

    it('Test 3 - ensure that next link on priced items page takes to closeout page', () => {
        pricedItemsPage.closeoutLink.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/closeout');
    });
})