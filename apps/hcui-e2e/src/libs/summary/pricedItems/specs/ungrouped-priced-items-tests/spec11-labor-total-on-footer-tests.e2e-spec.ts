import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateLaborTotalOnFooter } from "../../utils/calculations-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsLaborTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    let totalLaborForRow1, totalLaborForRow2, totalLaborForRow3, expectedLaborTotal, newTotalLaborForRow1 ='';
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
            unitPrice: 6.54,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 6.54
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
            unitPrice: 6.54,
            unitLabor: 0.045,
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
        totalLaborForRow1 = formatNumber(rolledUpQuantityForRow1 * dataArray[0].unitLabor, ''+localisation, '1.3-3');

        totalLaborForRow2 = formatNumber(dataArray[2].quantity * dataArray[2].unitLabor, ''+localisation, '1.3-3');

        totalLaborForRow3 = formatNumber(dataArray[3].quantity * dataArray[3].unitLabor, ''+localisation, '1.3-3');

        const laborTotal = parseFloat(totalLaborForRow1.replace(/,/g, '')) + parseFloat(totalLaborForRow2.replace(/,/g, '')) + parseFloat(totalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(laborTotal, ''+localisation, '1.3-3');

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

    it('Test01 - ensure that default value of labor total is correct', async () => {
        const displayedLaborTotal = await calculateLaborTotalOnFooter();
        expect(displayedLaborTotal).toEqual(expectedLaborTotal);
    })

    it('Test02 - ensure that displayed default labor total is correct', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test03 - ensure that displayed labor total calculation is correct when labor value is changed for item with qty=0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '78.000');
        expect(calculateLaborTotalOnFooter()).toEqual(expectedLaborTotal);
    })

    it('Test04 - ensure that displayed labor total is correct when labor value is changed for item with qty=0', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test05 - ensure that displayed labor total calculation is correct when labor value is changed for row 2', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '24.750');

        newTotalLaborForRow1 = formatNumber(rolledUpQuantityForRow1 * 24.750, ''+localisation, '1.3-3');

        const newLaborTotal = parseFloat(totalLaborForRow2.replace(/,/g, '')) + parseFloat(newTotalLaborForRow1.replace(/,/g, '')) + parseFloat(totalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(newLaborTotal, ''+localisation, '1.3-3');

        const displayedMaterialTotal = calculateLaborTotalOnFooter();

        expect(displayedMaterialTotal).toEqual(expectedLaborTotal);
    })

    it('Test06 - ensure that displayed labor total is correct when labor value is changed', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test07- ensure that labor total is correct when labor value is changed from 0 value', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.777');

        const newTotalLaborForRow3 = formatNumber(dataArray[3].quantity * 24.777, ''+localisation, '1.3-3');

        const laborTotal = parseFloat(totalLaborForRow2.replace(/,/g, '')) + parseFloat(newTotalLaborForRow1.replace(/,/g, '')) + parseFloat(newTotalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(laborTotal, ''+localisation, '1.3-3');

        const displayedLaborTotal = calculateLaborTotalOnFooter();

        expect(displayedLaborTotal).toEqual(expectedLaborTotal);
    })

    it('Test08 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })
})