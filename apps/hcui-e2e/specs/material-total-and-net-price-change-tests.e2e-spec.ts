import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal, isCorrectMaterialTotalDisplayed } from "../../../common_e2e_files/utils//calculations-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { browser } from "protractor";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { calculateMaterialTotalUsingData, calculateMaterialTotalNetPriceChangedUsingData } from "../../../common_e2e_files/utils/material-total-calculations-using-data-helper.util";

describe('Priced Items - Material total when net price changed Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('PricedItemsMaterialTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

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
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that default value of material total is correct', () => {
        expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalUsingData());
    })

    it('Test 2 - ensure that displayed material total is correct when net price is changed when items are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');
        expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalNetPriceChangedUsingData(0));
    })

    it('Test 3 - ensure that material total is correct when net price is changed when items are grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System);
        pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.NetPrice, 99.99);  //row 17 when ungrouped
        pricedItemsPage.enterNewValueInGridCell(27, PricedItemsGridColumns.NetPrice, 99.99); //row 5 when ungrouped
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        //net price is changed for 0th row in the previous test. So that needs to be added in the modified rows list
        expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalNetPriceChangedUsingData(0, 5, 17));
    })

    it('Test 4 - ensure that material total calculation is correct when net price is changed for multiple items when multi-grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.expandGroup('Chilled Water (Return),Bronze')
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, 23.33);    //row 16 when ungrouped
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.Material);
        //again include all previously changed rows 
        expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalNetPriceChangedUsingData(0, 5, 17, 16));
    })

    // // it('FAILING !!! - Test 10 - ensure that displayed material total calculation is correct when discount multiplier is changed when items are ungrouped', () => {
    // //     pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '99.999');
    // //     expect(calculateMaterialTotal()).toEqual('2008043.84');
    // // })

    // // it('FAILING !!! - Test 12 - ensure that material total is calculated correctly when discount multiplier is changed for multiple items when grouped', () => {
    // //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    // //     pricedItemsPage.expandGroup('Chilled water');
    // //     pricedItemsPage.expandGroup('Cold water');
    // //     pricedItemsPage.expandGroup('Domestic hot water');
    // //     pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.DiscountMultiplier, 99.99);
    // //     pricedItemsPage.enterNewValueInGridCell(7, PricedItemsGridColumns.DiscountMultiplier, 99.99);
    // //     pricedItemsPage.enterNewValueInGridCell(10, PricedItemsGridColumns.DiscountMultiplier, 99.99);
    // //     expect(calculateMaterialTotal()).toEqual('2024525.68');
    // // })
})