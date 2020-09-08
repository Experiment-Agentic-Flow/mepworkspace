import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";

xdescribe('Spec12 - Ungrouped Priced Items - Search Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsSearchTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "261",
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
            netPrice: 6.54,
            catalog:'e2e'
        },
        {
            id: '1',
            fittingEntryId: "261",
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
            netPrice: 6.54,
            catalog:'e2e'
        },
        {
            id: '2',
            fittingEntryId: "262",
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
            netPrice: 2999.99,
            catalog:'e2e'
        },
        {
            id: '3',
            fittingEntryId: "262",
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
            netPrice: 2999.99,
            catalog:'e2e'
        },
        {
            id: '4',
            fittingEntryId: "263",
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
            netPrice: 4589.99,
            catalog:'e2e'
        },
        {
            id: '5',
            fittingEntryId: "264",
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
            netPrice: 49.99,
            catalog:'e2e'
        },
        {
            id: '6',
            fittingEntryId: "265",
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
            catalog:'e2e'
        },
        {
            id: '7',
            fittingEntryId: "265",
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
            catalog:'e2e'
        }]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [fileName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that no data is displayed when searching on "System" column', async () => {
        await pricedItemsPage.enterTextInSearchBox('Chilled');
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test02 ensure that correct number of rows are displayed when text in search box is cleared', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(5);
    })

    it('Test03 ensure that search box can be cleared using backspace', async () => {
        await pricedItemsPage.enterTextInSearchBox('Chilled');
        await pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(5);
    })

    it('Test04 correct number of rows are displayed when searching on "Item Type" column', async () => {
        await pricedItemsPage.enterTextInSearchBox('Tee');
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('Test05 correct number of rows are displayed when searching on "Item Description" column', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('Type L')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('FAILING !! Test06 - correct number of rows are displayed when searching on "Item Description" column *HON-1113*', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('1')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('Test07 ensure that no data is displayed when searched on "Size" column', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('4')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test08 correct number of rows are displayed when searching on "Manufacturer" column', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('Weld')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(2);
    })    

    it('FAILING !! Test09 - ensure that no data is displayed when searched on "Quantity" column  *HON-1113*', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('163')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        await pricedItemsPage.clearTextInSearchBox();
    })

    it('FAILING !! Test10 - ensure that no data is displayed when searched on "Discount Multiplier" column  *HON-1113*', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 45.000);
        await pricedItemsPage.enterTextInSearchBox('45.00');
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })

    it('FAILING !! Test11 - ensure that no data is displayed when searched on "Price" column  *HON-1113*', async () => {
        await pricedItemsPage.enterTextInSearchBox('49.99');
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        await pricedItemsPage.clearTextInSearchBox();
    })

    it('FAILING !! Test12 - ensure that no data is displayed when searched on "Net price" column  *HON-1113*', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, 89.99);
        await pricedItemsPage.enterTextInSearchBox('89.99');
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! Test13 - ensure that no data is displayed when searched on "Labor" column  *HON-1113*', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('0.333')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        await pricedItemsPage.clearTextInSearchBox();
    })

    it('Test14 ensure that no data is displayed when searched on "Total Price" column', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('99.98')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test15 ensure that no data is displayed when searched on "Total Labor" column', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('33.633')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test16 ensure that no data is displayed when searching for item that does not exist', async () => {
        await pricedItemsPage.clearTextInSearchBox();
        await pricedItemsPage.enterTextInSearchBox('test')
        expect(await pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        await pricedItemsPage.clearTextInSearchBox();
    })
})