import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Net Price Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsNetPriceColumnTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();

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

    it('Test 1 - ensure that "Net Price ($)" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(1, PricedItemsGridColumns.NetPrice).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that "Net Price ($)" grid cell throws an error when a value greater than 99,999.0 is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '100000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 3 - ensure that error message text is correct when  a value greater than 99,999.0 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })


    it('Test 4 - ensure that "Net Price ($)" grid cell displays cancel changes icon on error - boundry value ( above maximum )', () => {
        pricedItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 5 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(formatNumber(takeoffData[1].netPrice,'en-US','1.2-2'));
        })
    })

    it('Test 6 - ensure that new value can be entered for "Net Price ($)"', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '5,432');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(formatNumber(takeoffData[1].changedNetPrice,'en-US','1.2-2'));
        })
    })

    it('Test 7 - ensure that "Net Price ($)" grid cell does not throw an error when blanked out', () => {
        pricedItemsPage.clearGridUsingBackspace(1, PricedItemsGridColumns.NetPrice);
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(false);
        })
    })

    it('Test 8 - ensure that "Net Price ($)" grid cell throws an error when negative value is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '-1.00');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 9 - ensure that error message text is correct when  -1 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })

    it('Test 10 - ensure that "Net Price ($)" grid cell edit can be cancelled on error - negative value', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(formatNumber(takeoffData[1].changedNetPrice,'en-US','1.2-2'));
        })
    })

});