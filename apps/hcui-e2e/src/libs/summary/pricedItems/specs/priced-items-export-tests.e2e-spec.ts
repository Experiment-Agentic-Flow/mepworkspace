import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Grid Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsGridTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that sub-menu is displayed when clicked on Export button', ()=>{
        pricedItemsPage.clickExportButton();
        expect(pricedItemsPage.isSubMenuDisplayed()).toBe(true);
    })

});