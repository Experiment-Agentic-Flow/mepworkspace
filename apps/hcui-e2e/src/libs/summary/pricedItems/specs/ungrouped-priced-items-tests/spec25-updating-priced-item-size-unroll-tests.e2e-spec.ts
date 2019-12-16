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

describe('Spec25 - Ungrouped Priced Items - Updating priced item size from takeoff tests', () => {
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
            quantity: 110,
            unitPrice: 6.54,
            unitLabor: 0.053,
            updatedLabor: 24.000,
            discountMultiplier: 1.000,
            updatedDiscountMultiplier: 9.000,
            netPrice: 6.54
        },  
        {
            id: '1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '2',
            quantity: 189,
            unitPrice: 21.92,
            unitLabor: 0.075,
            discountMultiplier: 1.000,
            netPrice: 21.92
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
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)',' Type L Hard Copper Tube PE','1',189.00);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)',' Type L Hard Copper Tube PE','1',110.00);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that manually changed values stay highlighted when size is updated and items are unrolled', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, dataArray[0].updatedDiscountMultiplier);
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, dataArray[0].updatedLabor);
        
        await navigateToTicksheetPage();
        await ticksheetPage.updateSize(0, '2');

        await navigateToSummaryPage();
        
        expect(await pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();
    })

    it('Test02 ensure that quantity is updated successfully from takeoff', async () => {
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Size, 1)).toEqual(['2']);       
    })

    it('Test03 ensure that other grid cells are updated correctly after quantity is changed from takeoff - row 0', async () => {
        const expectedNetPrice = formatNumber(dataArray[0].updatedDiscountMultiplier * dataArray[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * dataArray[0].quantity, localisation, '1.2-2');
  
        expect(await pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[0].sizeId,
            dataArray[0].manufacturerName,
            dataArray[0].vendor,
            formatNumber(dataArray[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[0].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[0].updatedDiscountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(dataArray[0].updatedLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(dataArray[0].quantity * dataArray[0].updatedLabor, 'en-US', '1.3-3')
        ]);
    })

    it('Test04 ensure that other grid cells are updated correctly after quantity is changed from takeoff - row 1', async () => {
        expect(await pricedItemsPage.getAllCellValuesForRow(1)).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[1].sizeId,
            dataArray[0].manufacturerName,
            dataArray[0].vendor,
            formatNumber(dataArray[1].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[1].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[1].discountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[1].netPrice, localisation, '1.2-2'),
            formatNumber(dataArray[1].unitLabor, localisation, '1.3-3'),
            formatNumber(dataArray[1].netPrice * dataArray[1].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[1].quantity * dataArray[1].unitLabor, 'en-US', '1.3-3')
        ]);
    })
})