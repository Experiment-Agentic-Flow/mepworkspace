import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { DrawingsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/drawings/pages/drawings.page";
import { SystemsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/pages/systems.page";
import { TicksheetPage } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/pages/ticksheet.page";
import { addSystems } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../../../../../../../apps/hcui-e2e/src/libs/takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../../../../../apps/hcui-e2e/src/libs/common/utils/navigation-helper.util";
import { addTakeoffItem, addMultipleTakeoffItems } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/utils/upload-takeoff-item-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec28 - Ungrouped Priced Items - Deleting items from takeoff and summary page test - Retaining edit after delete test', () => {
    const estimateName = generateUniqueName('PricedItemsRetainingEditAfterDeleteTests');
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const drawingName = 'E1.1 - Trimble WCO';
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "351",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189.00,
            unitPrice: 6.29,
            unitLabor: 0.053,
            updatedLabor: 0.250,
            discountMultiplier: 1.000,
            updatedDiscountMultiplier: 9.000,
            netPrice: 6.29,
            catalog:'e2e'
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

    it('Test01 - ensure that edited values are retained when items are unrolled as a result of deleting', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, dataArray[0].updatedLabor);
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, dataArray[0].updatedDiscountMultiplier);

        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(0);

        await navigateToSummaryPage();

        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();

        const displayedCellValuesForRow0 = await pricedItemsPage.getAllCellValuesForRow(0);

        expect(displayedCellValuesForRow0).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[0].sizeId,
            dataArray[0].manufacturerName,
            dataArray[0].vendor,
            formatNumber(dataArray[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[0].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[0].updatedDiscountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[0].unitPrice * dataArray[0].updatedDiscountMultiplier, localisation, '1.2-2'),
            formatNumber(dataArray[0].updatedLabor, localisation, '1.3-3'),
            formatNumber(dataArray[0].unitPrice * dataArray[0].updatedDiscountMultiplier * dataArray[0].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[0].updatedLabor * dataArray[0].quantity, localisation, '1.3-3')
        ])
    })
})