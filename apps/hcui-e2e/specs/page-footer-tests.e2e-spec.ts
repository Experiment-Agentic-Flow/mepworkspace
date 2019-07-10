import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { SummaryPage } from "../../../common_e2e_files/pages/summary/summary.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";

describe('Priced Items - Summary page footer Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('PricedItemsPageFooterTests');

    beforeAll(async() => {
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

    it('Test 1 - ensure that correct message is displayed in footer', () => {
        pricedItemsPage.selectRows(0, 1, 2, 3);
        browser.sleep(5000);
        pricedItemsPage.footerMessage.getText().then((footerText)=>{
            expect(footerText).toEqual('4 item(s) selected');
        })
    })

    it('Test 2 - ensure that "deselect all" deselcts all selected rows', () => {
        pricedItemsPage.deselectAll.click();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
            ,false, false, false, false, false, false, false, false, false]
        );
    })

    it('Test 3 - ensure that back link on priced items page takes to takeoff page', () => {
        pricedItemsPage.backLink.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
        browser.sleep(5000);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();
    })

    it('Test 4 - ensure that next link on priced items page takes to closeout page', () => {
        pricedItemsPage.closeoutLink.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/closeout');
    })
})