import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, calculateTotalPriceSummary } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateNetPriceForAllRows, calculateNetPriceForRows, calculateTotalPriceForRowsDiscountChanged, calculateTotalPriceSummaryUsingData } from "../utils/calculations-using-data-helper.util";
import { browser } from "protractor";

describe('Priced Items - Apply discount multiplier when grouped calculation Tests:', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');

    beforeAll(async() => {
        // await seeder.login(
        //     process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        // await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        // await seeder.seedData(
        //     estimateName,
        //     '0000001',
        //     'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
        //     takeoffData);

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();
           
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System, PricedItemsGridColumns.Material);
        pricedItemsPage.selectRows(0, 1, 6, 7, 9, 10);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    // it('Test 1 - ensure that discount multiplier is applied correctly when multiple grouped rows are selected', () => {
    //     pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 6, 7, 9, 10).then((cellValues) => {
    //         expect(cellValues).toEqual(['9.000', '9.000', '9.000', '9.000', '9.000', '9.000']);
    //     })
    // })

    // it('Test 2 - ensure that net price is correct after new discount mutiplier is applied to multiple grouped rows', () => {
    //     pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 6, 7, 9, 10).then((cellValues) => {
    //         //when rows are grouped, row numbers in data file are different to row numbers in grid
    //         expect(cellValues).toEqual(calculateNetPriceForRows(9.000, 0, 1, 18, 19, 21, 22));
    //     })
    // })

    // it('Test 3 - ensure that total price is correct after new discount mutiplier is applied', () => {
    //     pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 6, 7, 9, 10).then((cellValues) => {
    //         expect(cellValues).toEqual(calculateTotalPriceForRowsDiscountChanged(9.000, 0, 1, 18, 19, 21, 22));
    //     })
    // })

    // it('Test 4 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
    //     browser.executeScript('window.scrollTo(0,0);')
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     const totalPriceSummary = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Chilled Water (Return)', 9.00, 0, 1, 5, 6, 7, 9).then(priceSummary => { 
    //         return priceSummary;
    //     })
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)').then((groupHeaderCellValues) => {  
    //            totalPriceSummary.then((priceSummary)=>{
    //             expect(groupHeaderCellValues[2]).toEqual(priceSummary)
    //            })
    //     })    
    // })

    // it('Test 5 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
    //     browser.executeScript('window.scrollTo(0,0);')
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     const totalPriceSummary = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Heating Hot Water (Return)', 9.00, 0, 1, 5, 6, 7, 9).then(priceSummary => { 
    //         return priceSummary;
    //     })
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)').then((groupHeaderCellValues) => {  
    //            totalPriceSummary.then((priceSummary)=>{
    //             expect(groupHeaderCellValues[2]).toEqual(priceSummary)
    //            })
    //     }) 
    // })

    it('Test 6 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        browser.executeScript('window.scrollTo(0,0);')
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        const totalPriceSummary = calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Potable Water, Cold', 9.00, 0, 1, 5, 6, 7, 9).then(priceSummary => { 
            return priceSummary;
        })
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getCellValuesForGroupHeaderRow('Potable Water, Cold').then((groupHeaderCellValues) => {  
               totalPriceSummary.then((priceSummary)=>{
                expect(groupHeaderCellValues[2]).toEqual(priceSummary)
               })
        })
    })

    // it('Test 9 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
    //     pricedItemsPage.collapseGroup('Cold water');
    //     pricedItemsPage.collapseGroup('Domestic hot water');
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Chilled water')).toBeTruthy();
    // })

    // it('Test 10 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
    //     pricedItemsPage.collapseGroup('Chilled water');
    //     pricedItemsPage.expandGroup('Cold water');
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Cold water')).toBeTruthy();
    // })

    // it('Test 11 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
    //     pricedItemsPage.collapseGroup('Cold water');
    //     pricedItemsPage.expandGroup('Domestic hot water');
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Domestic hot water')).toBeTruthy();
    // })
})