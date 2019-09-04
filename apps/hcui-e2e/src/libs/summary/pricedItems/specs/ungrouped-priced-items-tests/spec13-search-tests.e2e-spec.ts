import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Search Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsSearchTests');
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
        },
        {
            id: '1',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '2',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '3',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '4',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '5',
            fittingEntryId: "3",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        },
        {
            id: '6',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '7',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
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

    it('Test01 - ensure that no data is displayed when searching on "System" column', async () => {
        pricedItemsPage.enterTextInSearchBox('Chilled');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('Test02 - ensure that correct number of rows are displayed when text in search box is cleared', async () => {
        pricedItemsPage.clearTextInSearchBox();
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(5);
    })

    it('Test03 - ensure that search box can be cleared using backspace', async () => {
        pricedItemsPage.enterTextInSearchBox('Chilled');
        pricedItemsPage.clearSearchBoxUsingBackspace();
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(5);
    })

    it('Test04 - correct number of rows are displayed when searching on "Item Type" column', async () => {
        pricedItemsPage.enterTextInSearchBox('Tee');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(1);
    })

    it('Test05 - correct number of rows are displayed when searching on "Item Description" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Type L')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(1);
    })

    it('FAILING !! - Test06 - correct number of rows are displayed when searching on "Item Description" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('1')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(1);
    })

    it('Test07 - ensure that no data is displayed when searched on "Size" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('4')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('Test08 - correct number of rows are displayed when searching on "Manufacturer" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Weld')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(2);
    })    

    it('FAILING !! - Test09 - ensure that no data is displayed when searched on "Quantity" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('163')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
        pricedItemsPage.clearTextInSearchBox();
    })

    it('FAILING !! - Test10 - ensure that no data is displayed when searched on "Discount Multiplier" column', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 45.000);
        pricedItemsPage.enterTextInSearchBox('45.00');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        await expect(noOfDisplayedRows).toEqual(0);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })

    it('FAILING !! - Test11 - ensure that no data is displayed when searched on "Price" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('49.99')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
        pricedItemsPage.clearTextInSearchBox();
    })

    it('FAILING !! - Test12 - ensure that no data is displayed when searched on "Net price" column', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, 89.99);
        pricedItemsPage.enterTextInSearchBox('89.99');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('FAILING !! - Test13 - ensure that no data is displayed when searched on "Labor" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('0.333')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('Test14 - ensure that no data is displayed when searched on "Total Price" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('99.98')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('Test15 - ensure that no data is displayed when searched on "Total Labor" column', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('33.633')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
    })

    it('Test16 - ensure that no data is displayed when searching for item that does not exist', async () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('test')
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        expect(noOfDisplayedRows).toEqual(0);
        pricedItemsPage.clearTextInSearchBox();
    })
})