import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser, protractor } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Grid Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsGridTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: '1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '1',
            fittingEntryId: '1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '2',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45.00,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '3',
            fittingEntryId: "4",
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Brass',
            manufacturerName: 'Uponor',
            itemType: 'Pipe',
            itemName: 'B43 SMLS STD Red Brass Pipe Thrd',
            sizeId: '1',
            quantity: 789.00,
            unitPrice: 56.66,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 56.66,
        },
        {
            id: '4',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
        {
            id: '5',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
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

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 - ensure that net price grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Potable Water, Cold');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 2 - ensure that discount multiplier grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 3 - ensure that labor grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 4 - ensure that apply discount multiplier button is not displayed when items are grouped', async () => {
        await pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })  
    
    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec2-grid-tests-when-items-are-grouped.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});