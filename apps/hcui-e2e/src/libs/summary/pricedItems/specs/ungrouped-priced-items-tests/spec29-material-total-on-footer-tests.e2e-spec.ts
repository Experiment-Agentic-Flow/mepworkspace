import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { calculateProjectTotal } from "../../utils/calculations-helper.util";

describe('Spec29 - Ungrouped Priced Items - Material total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsMaterialTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    let materialTotalForRow1, materialTotalForRow2, materialTotalForRow3, expectedMaterialTotal ='';
    let rolledUpQuantityForRow1 = 0;
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "361",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 8.88,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 8.88,
            catalog:'e2e'
        },
        {
            id: '1',
            fittingEntryId: "362",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 8.88,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 8.88,
            catalog:'e2e'
        },
        {
            id: '2',
            fittingEntryId: "363",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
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
            fittingEntryId: "364",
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
            unitLabor: 0.000,
            catalog:'e2e'
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [fileName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();

        rolledUpQuantityForRow1 = dataArray[0].quantity + dataArray[1].quantity;
        materialTotalForRow1 = formatNumber(rolledUpQuantityForRow1 * dataArray[0].netPrice, ''+localisation, '1.2-2');

        materialTotalForRow2 = formatNumber(dataArray[2].quantity * dataArray[2].netPrice, ''+localisation, '1.2-2');

        materialTotalForRow3 = formatNumber(dataArray[3].quantity * dataArray[3].netPrice, ''+localisation, '1.2-2');

        const materialTotal = parseFloat(materialTotalForRow1.replace(/,/g, '')) + parseFloat(materialTotalForRow2.replace(/,/g, '')) + parseFloat(materialTotalForRow3.replace(/,/g, ''));
        expectedMaterialTotal = formatNumber(materialTotal, ''+localisation, '1.2-2');

        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that default value of labor total is correct', async () => {
        const displayedMaterialTotal = await calculateProjectTotal();
        expect(displayedMaterialTotal).toEqual(expectedMaterialTotal);
        expect(await pricedItemsPage.getProjectTotal()).toEqual('$'+displayedMaterialTotal);
    })

    it('Test02 ensure that displayed default labor total is correct', async () => {
        expect(await pricedItemsPage.getProjectTotal()).toEqual('$'+expectedMaterialTotal);
    })
})