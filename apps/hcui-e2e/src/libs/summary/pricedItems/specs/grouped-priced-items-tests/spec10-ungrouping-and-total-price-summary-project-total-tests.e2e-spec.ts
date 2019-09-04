import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Total price summary and project total Tests when items are ungrouped', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsTotalPriceSummaryUngroupingTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO';
    const fileName2 = 'E2.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let expectedTotalPriceSummaryForGroup1, expectedTotalPriceSummaryForGroup2, expectedProjectTotal = '';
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
            quantity: 34.88,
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
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 222.77,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        }, 
        {
            id: '4',
            fittingEntryId: "3",
            drawingName: 'E2.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2.000,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        }
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        const estimate = await seeder.createEstimate(estimateName, '0000001');

        await seeder.seedDataForEstimate(
            estimate,
            fileName1,
            dataArray.slice(0, 3));

        await seeder.seedDataForEstimate(
            estimate,
            fileName2,
            dataArray.slice(3, 6));

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/estimates'));
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 1);
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.Drawing, 0);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that total price summary is correct for group when ungrouped by drawing column - group 1', async () => {
        const rolledUpQuantityForGroup1Row1 = formatNumber(dataArray[0].quantity + dataArray[3].quantity,''+localisation, '1.2-2');

        const netPriceForGroup1Row1 = formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier, '' + localisation, '1.2-2');
        const totalPriceForGroup1Row1 = formatNumber(parseFloat(netPriceForGroup1Row1.replace(/,/g, '')) * parseFloat(rolledUpQuantityForGroup1Row1.replace(/,/g,'')), '' + localisation, '1.2-2');

        const netPriceForGroup1Row2 = formatNumber(dataArray[4].unitPrice * dataArray[4].discountMultiplier, '' + localisation, '1.2-2');
        const totalPriceForGroup1Row2 = formatNumber(parseFloat(netPriceForGroup1Row2.replace(/,/g, '')) * dataArray[4].quantity, '' + localisation, '1.2-2');

        const totalPriceSummaryForGroup1 = parseFloat(totalPriceForGroup1Row1.replace(/,/g, '')) + parseFloat(totalPriceForGroup1Row2.replace(/,/g, ''));
        expectedTotalPriceSummaryForGroup1 = formatNumber(totalPriceSummaryForGroup1, '' + localisation, '1.2-2');

        const displayedTotolPriceSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)');

        expect(displayedTotolPriceSummaryForGroup[2]).toEqual(expectedTotalPriceSummaryForGroup1);
    })

    it('Test02 - ensure that total price summary is correct for group when ungrouped by drawing column - group 2', async () => {
        const netPriceForGroup2Row1 = formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier, '' + localisation, '1.2-2');
        const totalPriceForGroup2Row1 = formatNumber(parseFloat(netPriceForGroup2Row1.replace(/,/g, '')) * dataArray[1].quantity, '' + localisation, '1.2-2');

        const netPriceForGroup2Row2 = formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, '' + localisation, '1.2-2');
        const totalPriceForGroup2Row2 = formatNumber(parseFloat(netPriceForGroup2Row2.replace(/,/g, '')) * dataArray[2].quantity, '' + localisation, '1.2-2');

        const totalPriceSummaryForGroup2 = parseFloat(totalPriceForGroup2Row1.replace(/,/g, '')) + parseFloat(totalPriceForGroup2Row2.replace(/,/g, ''));
        expectedTotalPriceSummaryForGroup2 = formatNumber(totalPriceSummaryForGroup2, '' + localisation, '1.2-2');

        const displayedTotolPriceSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)');

        expect(displayedTotolPriceSummaryForGroup[2]).toEqual(expectedTotalPriceSummaryForGroup2);
    })

    it('Test03 - ensure that project total is correct', async () => {
        const projectTotal = parseFloat(expectedTotalPriceSummaryForGroup1.replace(/,/g, '')) + parseFloat(expectedTotalPriceSummaryForGroup2.replace(/,/g, ''));
        expectedProjectTotal = formatNumber(projectTotal, '' + localisation, '1.2-2');

        const displayedProjectTotal = await pricedItemsPage.getProjectTotal();

        expect(displayedProjectTotal).toEqual('$' + expectedProjectTotal);
    })

    it('Test04 - ensure that project total is correct when items are ungrouped', async () => {
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.System, 0);

        const displayedProjectTotal = await pricedItemsPage.getProjectTotal();

        expect(displayedProjectTotal).toEqual('$' + expectedProjectTotal);
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec10-ungrouping-and-total-price-summary-project-total-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});