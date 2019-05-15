import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";

describe('Priced Items - Grid Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async() => {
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
        deleteAllEstimates();
    })

    it('Test 1 - ensure that only one header row is displayed', () => {
        expect(pricedItemsPage.getNumberOfRowsInHeadersTable()).toEqual(1);
    })

    it('Test 2 - ensure that correct number of rows are displayed in priced items data table', () => {
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(takeoffData.length);
    })

    it('Test 3 - ensure that correct number of columns are  displayed in priced items table', () => {
        expect(pricedItemsPage.getNumberOfColumnsInGrid()).toEqual(14);
    })

    it('Test 4 - esnure that all header texts are correct', () => {
        pricedItemsPage.getColumnHeadersInGrid().then((headerText) => {
            expect(headerText).toEqual(['',
                'System',
                'Material',
                'Item Type',
                'Item Description',
                'Size',
                'Manufacturer',
                'Quantity',
                'Price ($)',
                'Discount\nMultiplier',
                'Net\nPrice ($)',
                'Labor\n(hrs)',
                'Total\nPrice ($)',
                'Total\nLabor (hrs)'])
        })
    })

    it('Test 5 - ensure that images are displayed for all the items', () => {
        expect(pricedItemsPage.getNumberOfMaterailImages()).toEqual(takeoffData.length);
    })

    it('Test 6 - ensure that correct image is displayed for Material', () => {
        pricedItemsPage.getAllMaterialImages().then((materialImages) => {
            expect(materialImages).toEqual([
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png'
            ])
        })
    })

    it('Test 7 - ensure that correct row is selected when select row is checked', () => {
        pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false
                , false, false, false, false, false, false, false, false, false]
        );
    })

    it('Test 8 - ensure that all rows are selected when select all rows is checked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true
                , true, true, true, true, true, true, true, true, true]
        );
    })

    it('Test 9 - ensure that all rows are de-selected when select all rows is unchecked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false,false, false,false, false, false, false, false
                , false, false, false, false, false, false, false, false, false]
        );
    })
});