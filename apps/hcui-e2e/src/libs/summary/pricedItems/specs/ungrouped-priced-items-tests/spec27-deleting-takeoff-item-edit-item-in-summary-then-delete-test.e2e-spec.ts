import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { addSystems } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { setDrawingScale } from "../../../../takeoff/utils/set-drawing-scale-helper.util";
import { TicksheetPage } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/pages/ticksheet.page";

describe('Spec27 - Ungrouped Priced Items - Deleting items from takeoff and summary page test - Editing Item in Summary', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffEditingItemTest');
    const pricedItemsPage = new PricedItemsPage();
    const ticksheetPage = new TicksheetPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const drawingName = 'E1.1 - Trimble WCO.pdf';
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
            unitPrice: 6.54,
            unitLabor: 0.053,
            updatedLabor: 0.500,
            discountMultiplier: 1.000,
            updatedDiscountMultplier: 1.500,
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
            sizeId: '1',
            quantity: 555,
            unitPrice: 6.54,
            unitLabor: 0.053,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
    ]

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)', 'Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', ' Type L Hard Copper Tube PE', '1', 189);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that summary page is updated when an item is deleted from takeoff - delete an item which is edited in summary', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '1.500');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.555');

        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(0);

        await browser.refresh();

        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', ' Type L Hard Copper Tube PE', '1', 555);

        await navigateToSummaryPage();

        const displayedCellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(0);

        expect(displayedCellValuesForRow).toEqual([
            dataArray[1].itemType,
            dataArray[1].itemName,
            dataArray[1].sizeId,
            dataArray[1].manufacturerName,
            dataArray[1].vendor,
            formatNumber(dataArray[1].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[1].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[1].discountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier, localisation, '1.2-2'),
            formatNumber(dataArray[1].unitLabor, localisation, '1.3-3'),
            formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier * dataArray[1].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[1].unitLabor * dataArray[1].quantity, localisation, '1.3-3')
        ])
    })
})