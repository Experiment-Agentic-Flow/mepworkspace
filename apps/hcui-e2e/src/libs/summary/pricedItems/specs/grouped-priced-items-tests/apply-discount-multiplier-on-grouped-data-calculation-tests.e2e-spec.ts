import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { browser } from "protractor";
import { calculateNetPriceForRows } from "../../utils/net-price-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsDiscountChanged } from "../../utils/total-price-calculations-using-data-helper.util";
import { calculateTotalPriceSummaryUsingData } from "../../utils/total-price-summary-calculations-using-data-helper.util";

describe('Priced Items - Apply discount multiplier when grouped calculation Tests:', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierGroupedItemsTests');

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);  

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();

        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System);        
        pricedItemsPage.selectRows(0, 1, 18, 19, 21, 27);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();     
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple grouped rows are selected', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 18, 19, 21, 27).then((cellValues) => {
            expect(cellValues).toEqual(['9.000', '9.000', '9.000', '', '9.000', '']);
        })
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        browser.executeScript('window.scrollTo(0,0);')
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        const netPriceForRowsUsingData = calculateNetPriceForRows(0, 1, 5, 6, 7, 9);
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 5, 6, 7, 9).then((cellValues) => {
            expect(cellValues).toEqual(netPriceForRowsUsingData);
        })
    })

    it('Test 3 - ensure that total price is correct after new discount mutiplier is applied', () => {
        const totalPriceForRowsUsingData = calculateTotalPriceForRowsDiscountChanged(0, 1, 5, 6, 7, 9);
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 5, 6, 7, 9).then((cellValues) => {
            expect(cellValues).toEqual(totalPriceForRowsUsingData);
        })
    })

    it('Test 4 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
        const totalPriceSummaryForGroupUsingData = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Chilled Water (Return)', 0, 1, 5, 6, 7, 9);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)').then((groupHeaderCellValues) => {
            expect(groupHeaderCellValues[2]).toEqual(totalPriceSummaryForGroupUsingData);
        })
    })

    it('Test 5 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
        browser.executeScript('window.scrollTo(0,0);')
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        const totalPriceSummary = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Heating Hot Water (Return)', 0, 1, 5, 6, 7, 9);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)').then((groupHeaderCellValues) => {
            expect(groupHeaderCellValues[2]).toEqual(totalPriceSummary);
        })
    })

    it('Test 6 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        browser.executeScript('window.scrollTo(0,0);')
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        const totalPriceSummaryUsingData = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Potable Water, Cold', 0, 1, 5, 6, 7, 9);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getCellValuesForGroupHeaderRow('Potable Water, Cold').then((groupHeaderCellValues) => {
            expect(groupHeaderCellValues[2]).toEqual(totalPriceSummaryUsingData);
        })
    })
})