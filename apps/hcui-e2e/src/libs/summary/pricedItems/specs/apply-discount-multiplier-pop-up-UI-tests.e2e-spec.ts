import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { browser, by } from "protractor";

describe('Priced Items - Apply discount multiplier pop up UI Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');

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
        //deleteAllEstimates();
    })

    fit('Test 1 - ensure that a dialogue is displayed when clicked on Apply Discount Multiplier button', async () => {
        await pricedItemsPage.selectRows(3);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        debugger;
        const element = await browser.element(by.className("dx-overlay-content dx-popup-normal dx-resizable")).getWebElement();
        const style = await element.getAttribute('style');
        const isDispalyed = await pricedItemsPage.changeDiscountMultiplierPopUp.isDisplayed()
        await expect(isDispalyed).toBeTruthy();
        await pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test 2 - ensure that title of pop up dialogue is correct', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();

        expect(pricedItemsPage.changeDiscountMultiplierPopUp.getText()).toEqual('Change discount multiplier');
        pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test 3 - ensure that default value of discount multiplier is 1.0', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        expect(pricedItemsPage.getTextDisplayedInDiscountMultiplierInputBox()).toEqual('1.000');
    })
})