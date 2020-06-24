import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";

describe('Spec20 - Ungrouped Priced Items - Export button Tests', () => {
    const estimateName = generateUniqueName('PricedItemsExportButtonTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "331",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 6.54,
            catalog:'e2e'
        },
        {
            id: '1',
            fittingEntryId: "331",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 6.54,
            catalog:'e2e'
        },
        {
            id: '2',
            fittingEntryId: "332",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 0,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99,
            catalog:'e2e'
        },
        {
            id: '3',
            fittingEntryId: "333",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: '',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.000,
            catalog:'e2e'
        },
    ]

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

    it('Test01 ensure that export button text is correct by default', async () => {
        expect(await pricedItemsPage.getExportButtonText()).toEqual('Download BOM');
    })

    it('Test02 ensure that export button text is correct when at least one row is selected', async () => {
        await pricedItemsPage.selectRows(0);
        expect(await pricedItemsPage.getExportButtonText()).toEqual('Download Selected Items');
    })

    it('Test03 ensure that export button text is correct when no rows are selected', async () => {
        await pricedItemsPage.unselectRows(0);
        expect(await pricedItemsPage.getExportButtonText()).toEqual('Download BOM');
    })

    it('Test04 ensure that export button text is correct when all rows are selected', async () => {
        await pricedItemsPage.selectAllRows();
        expect(await pricedItemsPage.getExportButtonText()).toEqual('Download Selected Items');
    })
});