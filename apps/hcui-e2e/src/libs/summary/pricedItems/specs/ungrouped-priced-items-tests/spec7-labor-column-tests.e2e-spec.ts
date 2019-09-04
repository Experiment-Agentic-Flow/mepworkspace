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

describe('Ungrouped Priced Items - Labor column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsLaborColumnTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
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
        },
        {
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
        }]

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

    it('Test01 - ensure that "Labor (hrs)" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.Labor).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test02 - ensure that "Labor (hrs)" can be 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.Labor, '0.000')
        const displayedLabor = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.Labor);
        expect(displayedLabor).toEqual('0.000');
    })

    it('Test03 - ensure that cancel changes icon is displayed when "Labor (hrs)" is set to -1', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '-1.00')
        expect(pricedItemsPage.isCancelChangesIconDisplayed()).toBeTruthy();
    })

    it('Test04 - ensure that invalid error message is displayed when "Labor (hrs)" is set to -1', () => {
        expect(pricedItemsPage.isInvalidValueErrorMessageDisplayed()).toBeTruthy();
    })

    it('Test05 - ensure that invalid error message text is correct when "Labor (hrs)" is set to -1', async () => {
        const errorMessage = await pricedItemsPage.getErrorMessageText();
        expect(errorMessage).toEqual('Labor must be a value of 0.0 or greater');
        await pricedItemsPage.clickCancelChangesIcon();
    })

    it('Test06 - ensure that labor grid cell is highlighted when edited', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.750');
        expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
    })
});