import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";
import { browser } from "protractor";
import { SummaryPage } from "../../pages/summary.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";

const dateFormat = require('dateformat');

describe('Priced Items - Apply discount multiplier button Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const summaryPage = new SummaryPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = 'PricedItemsApplyDiscountMultiplierButtonTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct message is displayed in footer', () => {
        pricedItemsPage.selectRows(0,1,2,3);
        expect(pricedItemsPage.footerMessage.getText()).toEqual('4 item(s) selected');
    })

    it('Test 2 - ensure that "deselect all" deselcts all selected rows', () => {
        pricedItemsPage.deselectAll.click();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual([false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false]);
    })

    it('Test 3 - ensure that next link on priced items page is disabled by default', () => {
        expect(pricedItemsPage.isNextLinkClickable()).toBeFalsy();
    })

    it('Test 4 - ensure that correct link text is displayed', () => {
        expect(pricedItemsPage.nextLink.getText()).toEqual('Next: Quoted Items');
    })

    it('Test 5 - ensure that back link on priced items page takes to takeoff page', () => {
        pricedItemsPage.backLink.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();        
    })

    it('Test 6 - ensure that next link on priced items page is enabled when quoted items page is visited once', () => {
        summaryPage.clickQuotedItemsLink();
        summaryPage.clickPricedItemsLink();
        expect(pricedItemsPage.isNextLinkClickable()).toBeTruthy();
        summaryPage.clickPricedItemsLink();
    })

})