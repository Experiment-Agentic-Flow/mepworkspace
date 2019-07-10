import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { getNumberOfRowsWithTextUsingData, getNumberOfRowsWithSearchedTextUsingData } from "../../../common_e2e_files/utils/assertions-using-data.util";

describe('Priced Items - Search Tests',() => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsSearchTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll( async() => {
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

    it('Test 1 - ensure that correct number of rows are displayed when searching on "System" column', () => {
        pricedItemsPage.enterTextInSearchBox('Chilled');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(getNumberOfRowsWithSearchedTextUsingData('Chilled'));
    })

    it('Test 2 - ensure that correct number of rows are displayed when text in search box is cleared', () => {
        pricedItemsPage.clearTextInSearchBox();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(takeoffData.length);
    })

    it('Test 3 - ensure that correct number of rows are displayed when searching on "Material" column', () => {
        pricedItemsPage.enterTextInSearchBox('Iron');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(4);
    })

    it('Test 4 - ensure that search box can be cleared using backspace', () => {
        pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(takeoffData.length);
    })

    it('Test 5 - correct number of rows are displayed when searching on "Item Type" column', () => {
        pricedItemsPage.enterTextInSearchBox('Elbow');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(13);
    })

    it('Test 6 - correct number of rows are displayed when searching on "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Fig')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(getNumberOfRowsWithSearchedTextUsingData('Fig'));
    })

    it('Test 7 - ensure that no data is displayed when searched on "Size" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('1/4')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    //manufacturer is blank in data pulled from takeoff service
    // it('Test 8 - correct number of rows are displayed when searching on "Manufacturer" column', () => {
    //     pricedItemsPage.clearTextInSearchBox();
    //     pricedItemsPage.enterTextInSearchBox('Elk')
    //     expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(12);
    // })    

    it('FAILING !! - Test 9 - ensure that no data is displayed when searched on "Quantity" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('789')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 10 - ensure that no data is displayed when searched on "Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('15.00')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })    

    it('FAILING !! - Test 11 - ensure that no data is displayed when searched on "Discount Multiplier" column', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 9.000);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('9.000')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 12 - ensure that no data is displayed when searched on "Net Price" column', () => {2
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('49.99')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 13 - ensure that no data is displayed when searched on "Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('1.027')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 14 - ensure that no data is displayed when searched on "Total Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('4590.00')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 15 - ensure that no data is displayed when searched on "Total Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('34.918')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })     
    
    it('Test 16 - ensure that no data is displayed when searching for item that does not exist', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('test')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })
})