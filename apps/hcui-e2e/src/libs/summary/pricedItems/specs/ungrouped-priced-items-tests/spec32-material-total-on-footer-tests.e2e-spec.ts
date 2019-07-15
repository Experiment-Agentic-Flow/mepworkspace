import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateLaborTotalOnFooter } from "../../utils/calculations-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { calculateProjectTotal } from "../../utils/calculations-helper.util";

describe('Ungrouped Priced Items - Material total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsMaterialTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    let materialTotalForRow1, materialTotalForRow2, materialTotalForRow3, expectedMaterialTotal ='';
    let rolledUpQuantityForRow1 = 0;
    const localisation = 'en-US';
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
            unitPrice: 8.88,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 8.88
        },
        {
            id: '1',
            fittingEntryId: "5",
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
            netPrice: 8.88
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
            quantity: 0,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '3',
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
            unitLabor: 0.000,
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

        rolledUpQuantityForRow1 = dataArray[0].quantity + dataArray[1].quantity;
        materialTotalForRow1 = formatNumber(rolledUpQuantityForRow1 * dataArray[0].netPrice, ''+localisation, '1.2-2');

        materialTotalForRow2 = formatNumber(dataArray[2].quantity * dataArray[2].netPrice, ''+localisation, '1.2-2');

        materialTotalForRow3 = formatNumber(dataArray[3].quantity * dataArray[3].netPrice, ''+localisation, '1.2-2');

        const materialTotal = parseFloat(materialTotalForRow1.replace(/,/g, '')) + parseFloat(materialTotalForRow2.replace(/,/g, '')) + parseFloat(materialTotalForRow3.replace(/,/g, ''));
        expectedMaterialTotal = formatNumber(materialTotal, ''+localisation, '1.2-2');

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    fit('Test 1 - ensure that default value of labor total is correct', async () => {
        const displayedMaterialTotal = await calculateProjectTotal();
        expect(displayedMaterialTotal).toEqual(expectedMaterialTotal);
        expect(pricedItemsPage.getProjectTotal()).toEqual('$'+displayedMaterialTotal);
    })

    fit('Test 2 - ensure that displayed default labor total is correct', () => {
        expect(pricedItemsPage.getProjectTotal()).toEqual('$'+expectedMaterialTotal);
    })

    // it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changed for item with qty=0', async () => {
    //     await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '78.000');
    //     expect(calculateLaborTotalOnFooter()).toEqual(expectedMaterialTotal);
    // })

    // it('Test 4 - ensure that displayed labor total is correct when labor value is changed for item with qty=0', () => {
    //     expect(pricedItemsPage.getLaborTotal()).toEqual(expectedMaterialTotal+' hrs');
    // })

    // it('Test 5 - ensure that displayed labor total calculation is correct when labor value is changed for row 2', async () => {
    //     await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '24.750');

    //     newMaterialTotalForRow1 = formatNumber(rolledUpQuantityForRow1 * 24.750, ''+localisation, '1.3-3');

    //     const newLaborTotal = parseFloat(materialTotalForRow2.replace(/,/g, '')) + parseFloat(newMaterialTotalForRow1.replace(/,/g, '')) + parseFloat(materialTotalForRow3.replace(/,/g, ''));
    //     expectedMaterialTotal = formatNumber(newMaterialTotal, ''+localisation, '1.3-3');

    //     const displayedMaterialTotal = calculateMaterialTotalOnFooter();

    //     expect(displayedMaterialTotal).toEqual(expectedMaterialTotal);
    // })

    // it('Test 6 - ensure that displayed Material total is correct when Material value is changed', () => {
    //     expect(pricedItemsPage.getMaterialTotal()).toEqual(expectedMaterialTotal+' hrs');
    // })

    // it('Test 7- ensure that Material total is correct when Material value is changed from 0 value', async () => {
    //     await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.777');

    //     const newMaterialTotalForRow3 = formatNumber(dataArray[3].quantity * 24.777, ''+localisation, '1.3-3');

    //     const laborTotal = parseFloat(materialTotalForRow2.replace(/,/g, '')) + parseFloat(newMaterialTotalForRow1.replace(/,/g, '')) + parseFloat(newMaterialTotalForRow3.replace(/,/g, ''));
    //     expectedLaborTotal = formatNumber(laborTotal, ''+localisation, '1.3-3');

    //     const displayedLaborTotal = calculateLaborTotalOnFooter();

    //     expect(displayedLaborTotal).toEqual(expectedLaborTotal);
    // })

    // it('Test 8 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
    //     expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    // })
})