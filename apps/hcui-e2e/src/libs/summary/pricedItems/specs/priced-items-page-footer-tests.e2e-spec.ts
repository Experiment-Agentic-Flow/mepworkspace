import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { SummaryPage } from "../../pages/summary.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Summary page footer Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const summaryPage = new SummaryPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierButtonTests');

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
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false]
        );
    })

    it('Test 3 - ensure that back link on priced items page takes to takeoff page', () => {
        pricedItemsPage.backLink.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();        
    })
})