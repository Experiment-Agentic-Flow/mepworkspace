import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { addTakeoffItem, addMoreTakeoffItems } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { addSystems } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { setDrawingScale } from "../../../../takeoff/utils/set-drawing-scale-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";
import { browser } from "protractor";

describe('Spec21 - Ungrouped Priced Items - Adding priced items from takeoff tests', () => {
    const estimateName = generateUniqueName('PricedItemsAddingNewItemFromTakeOffTests');
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const drawingName = 'E1.1 - Trimble WCO.pdf';
    const localisation = 'en-US';
   
    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)','Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await browser.sleep(1500);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)','Type L Hard Copper Tube PE','1',189);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that manually changed values stay highlighted after a new item is added from takeoff', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.00');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '24.000');

        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)','Type L Hard Copper Tube PE','4',189.00);

        await navigateToSummaryPage();

        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();
    })

    it('Test02 ensure that a new item can be added successfully from takeoff', async () => {
        const newPricedItem = [{
            id: '6',
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '4',
            quantity: 189.00,
            unitPrice: 63.85,
            unitLabor: 0.150,
            discountMultiplier: 1.000,
            netPrice: 63.85
        }]

        const expectedNetPrice = formatNumber(newPricedItem[0].discountMultiplier * newPricedItem[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g, '')) * newPricedItem[0].quantity, localisation, '1.2-2');

        expect(await pricedItemsPage.getAllCellValuesForRow(1)).toEqual([
            newPricedItem[0].itemType,
            newPricedItem[0].itemName,
            newPricedItem[0].sizeId,
            newPricedItem[0].manufacturerName,
            newPricedItem[0].vendor,
            formatNumber(newPricedItem[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(newPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(newPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(newPricedItem[0].unitLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(newPricedItem[0].quantity * newPricedItem[0].unitLabor, 'en-US', '1.3-3')
        ]);
    })
})