import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { PricingUpdatePage } from "../../pages/pricing-update.page";

describe('Spec30 - Ungrouped Priced Items - pricing update tests', () => {
    const pricingUpdatePage = new PricingUpdatePage();
    const estimateName = generateUniqueName('PricedItemsPricingUpdateTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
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
        await loginIfUserIsNotAlreadyLoggedIn();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [fileName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that pricing update is displayed when there is at least one item with price update', async () => {
        expect(await pricingUpdatePage.isPricingUpdateInfoBoxDisplayed()).toBeTruthy();
        expect(await pricingUpdatePage.isPricingUpdateHeaderDisplayed()).toBeTruthy();
        expect(await pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.pricingUpdateInfoBoxBody)).toBeFalsy();
    })

    it('Test02 ensure that pricing update details are hidden by default', async () => {
        expect(await pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.showDetailsHeaderLink)).toBeTruthy();
        expect(await pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.hideDetailsHeaderLink)).toBeFalsy();
    })

    it('Test03 ensure that pricing update header text is correct', async () => {
        expect(await pricingUpdatePage.getPricingUpdateHeaderText()).toEqual('Pricing Update');
    })

    it('Test04 ensure that pricing update details can be viewed by clicking on the link', async () => {
        await pricingUpdatePage.clickShowDetailsLink();
        const pricingUpdateDetails = await pricingUpdatePage.getPricingUpdateDetails();
        expect(pricingUpdateDetails.indexOf('Some of these items may have a new price. Would you like to update the pricing in this estimate?')).toBeTruthy();
        await pricingUpdatePage.clickHideDetailsLink();
    })

    it('Test05 ensure that update prices link is clickable', async () => {
        await pricingUpdatePage.clickShowDetailsLink();
        expect(await pricingUpdatePage.isLinkOrButtonClickable(pricingUpdatePage.updatePricesButton)).toBeTruthy()
    })
})