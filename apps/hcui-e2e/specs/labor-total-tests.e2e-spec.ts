import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { calculateLaborTotal, isCorrectLaborTotalDisplayed } from "../../../common_e2e_files/utils/calculations-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { calculateLaborTotalUsingData } from "../../../common_e2e_files/utils/labor-calculations-using-data.util";


describe('Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsLaborTotalTests');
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

    it('Test 1 - ensure that labor total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateLaborTotal()).toEqual('433.250');
    })

    it('Test 2 - ensure that labor total is correct by default when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('433.250');
    })

    it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changed when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '99.999');
        expect(calculateLaborTotal()).toEqual('3,798.298 ');
    })

    it('Test 4 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('3,798.298');
    })

    it('Test 5 - ensure that labor total is calculated correctly when labor value is changed for multiple items when grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        pricedItemsPage.expandGroup('Potable Water, Cold');
        pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.Labor, 99.999);
        pricedItemsPage.enterNewValueInGridCell(8, PricedItemsGridColumns.Labor, 99.999);
        pricedItemsPage.enterNewValueInGridCell(17, PricedItemsGridColumns.Labor, 99.999);
        expect(calculateLaborTotal()).toEqual('16,694.074');
    })

    it('Test 6 - ensure that displayed labor total is correct when labor value is changed for multiple items when grouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('16,694.074');
    })

    // it('Test 7 - ensure that labor total calculation is correct when labor value is changed for multiple items when multi-grouped', () => {
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
    //     pricedItemsPage.expandGroup('Chilled water,Cast Iron (Weld)');
    //     pricedItemsPage.expandGroup('Cold water,Copper (Sweat)');
    //     pricedItemsPage.expandGroup('Domestic hot water,Copper (Sweat)');
    //     pricedItemsPage.expandGroup('Cold water,Steel');

    //     pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 23.333);
    //     pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.Labor, 0);
    //     expect(calculateLaborTotal()).toEqual('5517.279');
    // })

    // it('Test 8 - ensure that displayed labor total is correct when labor value is changed for multiple items when multi-grouped', () => {
    //     expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    // })

    // it('Test 9 - ensure that displayed labor total is correct when items are ungrouped', () => {
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.Material);
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    // })
})