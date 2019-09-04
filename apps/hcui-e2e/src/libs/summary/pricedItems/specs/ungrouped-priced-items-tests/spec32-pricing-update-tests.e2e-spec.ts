import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { PricingUpdatePage } from "../../pages/pricing-update.page";

describe('Ungrouped Priced Items - pricing update tests', () => {
    const pricingUpdatePage = new PricingUpdatePage();
    const estimateName = generateUniqueName('PricedItemsPricingUpdateTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        }
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that pricing update is displayed when there is at least one item with price update', async () => {
        await expect(pricingUpdatePage.pricingUpdateInfoBox.isDisplayed()).toBeTruthy();
        await expect(pricingUpdatePage.pricingUpdateHeader.isDisplayed()).toBeTruthy();
        await expect(pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.pricingUpdateInfoBoxBody)).toBeFalsy();
    })

    it('Test02 - ensure that pricing update details are hidden by default', async () => {
        await expect(pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.showDetailsHeaderLink)).toBeTruthy();
        await expect(pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.hideDetailsHeaderLink)).toBeFalsy();
    })

    it('Test03 - ensure that pricing update header text is correct', async () => {
        await expect(pricingUpdatePage.pricingUpdateHeader.getText()).toEqual('Pricing Update');
    })

    it('Test04 - ensure that pricing update details can be viewed by clicking on the link', async () => {
        await pricingUpdatePage.showDetailsHeaderLink.click();
        const pricingUpdateDetails = await pricingUpdatePage.pricingUpdateInfoBoxBody.getText();
        await expect(pricingUpdateDetails.indexOf('Some of these items may have a new price. Would you like to update the pricing in this estimate?')).toBeTruthy();
        await pricingUpdatePage.hideDetailsHeaderLink.click();
    })

    it('Test05 - ensure that update prices link is clickable', async () => {
        await pricingUpdatePage.showDetailsHeaderLink.click();
        await expect(pricingUpdatePage.isLinkOrButtonClickable(pricingUpdatePage.updatePricesButton)).toBeTruthy()
    })
})