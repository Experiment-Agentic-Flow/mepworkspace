import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";

describe('Grouped Priced Items - Ungrouping Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsUngroupingTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO.pdf';
    const fileName2 = 'E2.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '1',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129.00,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '3',
            fittingEntryId: "3",
            drawingName: 'E2.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2.00,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        },
    ]

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        const estimate = await seeder.createEstimate(estimateName, '0000001');

        await seeder.seedDaataForEstimate(
            estimate,
            fileName1,
            dataArray.slice(0, 3));

        await seeder.seedDaataForEstimate(
            estimate,
            fileName2,
            dataArray.slice(3, 6));

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of group rows are displayed when ungrouped by drawing column', async () => {
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.Drawing);
        expect(pricedItemsPage.getNumberOfAllGroupHeaderRows()).toEqual(2);
    })

    it('Test 2 - ensure that correct number of data rows are displayed when ungrouped by drawing column - group 1', async () => {
        await pricedItemsPage.expandGroup('Chilled Water (Return)');
        expect(pricedItemsPage.getNumberOfAllGroupHeaderRows()).toEqual(2);
        await pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 3 - ensure that correct number of data rows are displayed when ungrouped by drawing column - group 2', async () => {
        await pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.getNumberOfAllGroupHeaderRows()).toEqual(2);
        await pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 4 - ensure that correct number of rows are displayed when items are ungrouped', async () => {
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
    })
});