import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Labor change total labor calculation Tests', () => {
    const estimateName = generateUniqueName('PricedItemsLaborTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "14",
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '1/4',
            quantity: 743,
            unitPrice: 0.00,
            unitLabor: 0.000,
            discountMultiplier: null,
            netPrice: 0.00,
        }, {
            id: '1',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        },
        {
            id: '2',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 32,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        },
        {
            id: '3',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '1',
            quantity: 82,
            unitPrice: 9.34,
            unitLabor: 0.059,
            discountMultiplier: 1.000,
            netPrice: 9.34,
        }, {
            id: '4',
            fittingEntryId: "22",
            systemName: 'Chilled Water (Return)',
            materialName: 'Wrot Copper',
            manufacturerName: 'Nibco',
            itemType: 'Elbow',
            itemName: 'PC607 90 Elbow PxP',
            sizeId: '1/2',
            quantity: 0,
            unitPrice: 3.22,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 3.22,
        },]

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

    it('Test01 - ensure that "Total Labor (hrs)" is calculated correctly when Labor is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '8.750');

        const rolledUpQuantity = dataArray[1].quantity + dataArray[2].quantity;
        const expectedTotalLabor = formatNumber(rolledUpQuantity * 8.750, '' + localisation, '1.3-3');

        const displayedTotalLabor = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalLabor);
        expect(displayedTotalLabor).toEqual(expectedTotalLabor);

    })

    it('Test02 - ensure that total labor is 0 when labor is 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.000');
        const displayedTotalLabor = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalLabor);
        expect(displayedTotalLabor).toEqual('0.000');
    })

    it('Test03 - ensure that total labor is 0 when quantity is 0', async () => {
        const displayedTotalLabor = await pricedItemsPage.getRequiredCellValue(3, PricedItemsGridColumns.TotalLabor);
        expect(displayedTotalLabor).toEqual('0.000');
    })
});