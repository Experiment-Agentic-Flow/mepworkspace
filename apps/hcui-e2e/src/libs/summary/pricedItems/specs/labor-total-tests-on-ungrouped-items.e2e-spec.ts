import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectLaborTotalDisplayed, calculateLaborTotalOnFooter } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { GroupingDropDownList } from "../pages/grouping-drop-down-list.page";


describe('Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsLaborTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription); 
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that labor total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateLaborTotalOnFooter()).toEqual('433.402');
    })

    it('FAILING !! - Test 2 - ensure that labor total is correct by default when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('433.402 hrs');
    })

    it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changed when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '99.999');
        expect(calculateLaborTotalOnFooter()).toEqual('6,724.330');
    })

    it('FAILING !! - Test 4 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('6,724.330');
    })

    it('Test 4 - ensure that displayed labor total calculation is correct when labor value is changed from 0 value when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.Labor, '78.000');
        expect(calculateLaborTotalOnFooter()).toEqual('64,678.330');
    })

    it('FAILING !! - Test 5 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('64,678.330');
    })

    it('Test 6 - ensure that displayed labor total calculation is correct when labor value is changed for item with qty=0 when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.Labor, '78.000');
        expect(calculateLaborTotalOnFooter()).toEqual('64,678.330');
    })

    it('FAILING !! - Test 7 - ensure that displayed labor total is correct when labor value is changed for item with qty=0 when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual('64,678.330');
    })

    // it('Test 5 - ensure that labor total is calculated correctly when labor value is changed for multiple items when grouped', () => {
    //     groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
    //     pricedItemsPage.expandGroup('');
    //     pricedItemsPage.expandGroup('Chilled Water (Return)');
    //     pricedItemsPage.expandGroup('Heating Hot Water (Return)');
    //     pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 99.999);
    //     pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.Labor, 99.999);
    //     pricedItemsPage.enterNewValueInGridCell(15, PricedItemsGridColumns.Labor, 99.999);
    //     expect(calculateLaborTotalOnFooter()).toEqual('187,410.753');
    // })

    // it('Test 6 - ensure that displayed labor total is correct when labor value is changed for multiple items when grouped', () => {
    //     expect(pricedItemsPage.getLaborTotal()).toEqual('187,410.753');
    // })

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