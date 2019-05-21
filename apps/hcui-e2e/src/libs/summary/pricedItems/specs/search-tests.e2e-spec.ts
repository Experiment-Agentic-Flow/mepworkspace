import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";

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

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('FAILING !! - Test 1 - ensure that correct number of rows are displayed when searching on "System" column', () => {
        pricedItemsPage.enterTextInSearchBox('Chilled');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 2 - ensure that correct number of rows are displayed when text in search box is cleared', () => {
        pricedItemsPage.clearTextInSearchBox();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(25);
    })

    it('FAILING !! - Test 3 - ensure that correct number of rows are displayed when searching on "Material" column', () => {
        pricedItemsPage.enterTextInSearchBox('Iron');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 4 - ensure that search box can be cleared using backspace', () => {
        pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(25);
    })

    it('FAILING !!! - Test 5 - correct number of rows are displayed when searching on "Item Type" column', () => {
        pricedItemsPage.enterTextInSearchBox('Tee');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(3);
    })

    it('Test 6 - correct number of rows are displayed when searching on "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Type L')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(2);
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
        pricedItemsPage.enterTextInSearchBox('63')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 10 - ensure that no data is displayed when searched on "Price" column', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 9.000);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('15.00')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })    

    it('FAILING !! - Test 11 - ensure that no data is displayed when searched on "Discount Multiplier" column', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 9.099);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('9.099')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })

    it('FAILING !! - Test 12 - ensure that no data is displayed when searched on "Net Price" column', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 9.000);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('135.00');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })

    it('FAILING !! - Test 13 - ensure that no data is displayed when searched on "Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('0.333')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 14 - ensure that no data is displayed when searched on "Total Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('99.98')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 15 - ensure that no data is displayed when searched on "Total Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('197.250')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })     
    
    it('Test 16 - ensure that no data is displayed when searching for item that does not exist', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('test')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })
})