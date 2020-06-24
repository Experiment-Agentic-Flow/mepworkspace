import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { addSystems } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { setDrawingScale } from "../../../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { addTakeoffItem, addMultipleTakeoffItems } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { TicksheetPage } from "../../../../ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec26 - Ungrouped Priced Items - Deleting items from takeoff and summary page - Unrolling test', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffUnrollingTest');
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const drawingName = 'E1.1 - Trimble WCO';
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "341",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 111.00,
            unitPrice: 6.29,
            unitLabor: 0.053,
            discountMultiplier: 1.000,
            netPrice: 6.29
        },       
    ]
    const takeoffItems = [
        {
          takeoffListItem: 'Copper, Type L, 95/5 Solder-Chilled Water (Return)', 
          itemDescription: 'Type L Hard Copper Tube PE', 
          size: '1', 
          quantity: 189.00,
        },
        {
          takeoffListItem: 'Copper, Type L, 95/5 Solder-Chilled Water (Return)', 
          itemDescription: 'Type L Hard Copper Tube PE', 
          size: '1', 
          quantity: 111.00,
        }
      ]
    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)','Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addMultipleTakeoffItems(takeoffItems);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that summary page is updated when an item is deleted from takeoff - unrolling test', async () => {
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Quantity, 0)).toEqual(['300.00 ']);

        await navigateToTicksheetPage();

        await ticksheetPage.deleteTakeoffItem(1);

        await navigateToSummaryPage();

        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Quantity, 0)).toEqual(['111.00 ']);

        const displayedCellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(0);

        expect(displayedCellValuesForRow).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[0].sizeId,
            dataArray[0].manufacturerName,
            dataArray[0].vendor,
            formatNumber(dataArray[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[0].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[0].discountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier, localisation, '1.2-2'),
            formatNumber(dataArray[0].unitLabor, localisation, '1.3-3'),
            formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier * dataArray[0].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[0].unitLabor * dataArray[0].quantity, localisation, '1.3-3')
        ])
    })
})