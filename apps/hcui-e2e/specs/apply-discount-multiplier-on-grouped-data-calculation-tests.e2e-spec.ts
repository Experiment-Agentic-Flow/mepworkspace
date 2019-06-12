import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { browser } from "protractor";
import { calculateNetPriceForRows } from "../../../common_e2e_files/utils/net-price-calculations-using-data-helper.util";
import { calculateTotalPriceForRowsDiscountChanged } from "../../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";
import { calculateTotalPriceSummaryUsingData } from "../../../common_e2e_files/utils/total-price-summary-calculations-using-data-helper.util";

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
        //deleteAllEstimates();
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