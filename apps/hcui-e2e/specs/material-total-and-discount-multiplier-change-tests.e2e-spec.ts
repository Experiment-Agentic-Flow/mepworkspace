import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal, isCorrectMaterialTotalDisplayed } from "../../../common_e2e_files/utils/calculations-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { browser } from "protractor";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff//takeoff.page";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { calculateMaterialTotalUsingData, calculateMaterialTotalNetPriceChangedUsingData, calculateMaterialTotalDiscountChangedUsingData } from "../../../common_e2e_files/utils/material-total-calculations-using-data-helper.util";

describe('Priced Items - Material total when Discount multiplier changed Tests ', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsMaterialTotalDiscountChangeTests');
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

    it('Test 1 - ensure that material total is correct when discount multiplier is changed when items are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.DiscountMultiplier, '99.966');
        expect(calculateMaterialTotal()).toEqual('247,364.88');
    })


    it('Test 2 - ensure that material total is calculated correctly when discount multiplier is changed for multiple items when grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System);
        pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.DiscountMultiplier, 2.333); //row 10 when ungrouped
        pricedItemsPage.enterNewValueInGridCell(16, PricedItemsGridColumns.DiscountMultiplier, 2.333); //row 3 when ungrouped        
        pricedItemsPage.enterNewValueInGridCell(28, PricedItemsGridColumns.DiscountMultiplier, 2.333); //row 28 when ungrouped
        browser.executeScript('window.scrollTo(0,0);');
        pricedItemsPage.ungroupAllColumns(PricedItemsGridColumns.System);
        expect(calculateMaterialTotal()).toEqual('');
    })
})

    
