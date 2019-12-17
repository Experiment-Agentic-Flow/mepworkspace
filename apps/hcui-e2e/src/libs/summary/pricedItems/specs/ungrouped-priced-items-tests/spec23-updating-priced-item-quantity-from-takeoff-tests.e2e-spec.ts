import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { addSystems } from "../../../../systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { TicksheetPage } from "../../../../ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec23 - Ungrouped Priced Items - Updating priced item quantity from takeoff tests', () => {
    const estimateName = generateUniqueName('PricedItemsUpdatingItemFromTakeOffTests');
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const drawingName = 'E1.1 - Trimble WCO';
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            updatedQuantity: 9999.00,
            unitPrice: 6.54,
            unitLabor: 0.053,
            updatedLabor: 24.000,
            discountMultiplier: 1.000,
            updatedDiscountMultiplier: 9.000,
            netPrice: 6.54
        },       
    ]

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)',' Type L Hard Copper Tube PE','1',189);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that manually changed values stay highlighted when quantity is updated from takeoff', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, dataArray[0].updatedDiscountMultiplier);
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, dataArray[0].updatedLabor);
        
        await navigateToTicksheetPage();
        await ticksheetPage.updateQuantity(0, 9999.00);

        await navigateToSummaryPage();
        
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();
    })

    it('Test02 - ensure that quantity is updated successfully from takeoff', async () => {
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Quantity, 0)).toEqual(['9,999.00 ']);       
    })

    it('Test03 - ensure that other grid cells are updated correctly after quantity is changed from takeoff', async () => {
        const expectedNetPrice = formatNumber(dataArray[0].updatedDiscountMultiplier * dataArray[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * dataArray[0].updatedQuantity, localisation, '1.2-2');
  
        expect(await pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[0].sizeId,
            dataArray[0].manufacturerName,
            dataArray[0].vendor,
            formatNumber(dataArray[0].updatedQuantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[0].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[0].updatedDiscountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(dataArray[0].updatedLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(dataArray[0].updatedQuantity * dataArray[0].updatedLabor, 'en-US', '1.3-3')
        ]);
    })
})