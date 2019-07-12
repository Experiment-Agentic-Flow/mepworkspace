import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { PricingUpdatePage } from "../../pages/pricing-update.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";

describe('Ungrouped Priced Items - Updating price tests', () => {
    const pricingUpdatePage = new PricingUpdatePage();
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('PricedItemsUpdatingPriceTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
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
            unitPrice: 16.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 16.54
        },
        {
            id: '1',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 3000.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 3000.99
        },
        {
            id: '2',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 101.00,
            discountMultiplier: 1.000,
            netPrice: 101.00,
            unitLabor: 0.333,
        },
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
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '122.00');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '99.99');
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.000');
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    fit('Test01 - ensure that pricing update is displayed', async () => {
        expect(pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.pricingUpdateHeader)).toBeTruthy();
    })

    it('Test02 - ensure that prices are updated correctly when "Update Prices" button is clicked', async () => {
        await pricingUpdatePage.showDetailsHeaderLink.click();
        await pricingUpdatePage.updatePricesButton.click();
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0)).toEqual('');
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual('');
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 2)).toEqual('');
    })

    it('Test03 - ensure that discount multiplier, edited net price are returned to default value when "Update Prices" button is clicked', async () => {
        const newUnitPrice = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0)).toEqual(newUnitPrice);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0)).toEqual('1.000');
    })

    it('Test04 - ensure that edited discount multiplier, net price are returned to default value when "Update Prices" button is clicked', async () => {
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 1)).toEqual('1.000');
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual('');
    })

    it('Test05 - ensure that edited labor value is retained when "Update Prices" button is clicked', async () => {
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 2)).toEqual('24.000');
    })

    it('Test06 - ensure that manual updates that had bold text are returned to regular text', async () => {
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(1, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(2, PricedItemsGridColumns.Labor)).toBeFalsy();
    })

    it('Test07 - ensure that pricing update information box text is updated correctly after "Update Prices" button is clicked', async () => {
        await expect(pricingUpdatePage.pricingUpdateInfoBoxBody.getText()).toEqual('Some of these items may have a new price. Would you like to update the pricing in this estimate? Prices are up to date.')
    })
})