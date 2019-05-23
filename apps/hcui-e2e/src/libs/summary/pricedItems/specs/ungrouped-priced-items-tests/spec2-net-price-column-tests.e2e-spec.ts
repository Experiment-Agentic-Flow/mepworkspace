import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Net Price Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsNetPriceColumnTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "22",
            systemName: 'Chilled Water (Return)',
            materialName: 'Wrot Copper',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'PC607 90 Elbow PxP',
            sizeId: '1',
            quantity: 0,
            unitPrice: 0.00,
            unitLabor: 0.000,
            discountMultiplier: null,
            netPrice: 0.00,
        },
        {
            id: '1',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
        {
            id: '2',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 0,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '3',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 0,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
    ]

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that error message text is correct when  a value greater than 99,999.0 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '100000');
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })

    it('Test 2 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual(formatNumber(dataArray[0].netPrice, 'en-US', '1.2-2'));
        })
    })

    it('Test 3 - ensure that new value can be entered for "Net Price ($)" when unit price is 0', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '5,432.00');
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('5,432.00');
        })
    })

    it('Test 4 - ensure that new value can be entered for "Net Price ($)" when quantity is 0', () => {
        pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.NetPrice, '100.00');
        pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('100.00');
        })
    })

    it('Test 5 - ensure that new value can be entered for "Net Price ($)" when default net price is 0', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '100.00');
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('100.00');
        })
    })

    it('Test 6 - ensure that "Net Price ($)" grid cell does not throw an error when blanked out', () => {
        pricedItemsPage.clearGridUsingBackspace(2, PricedItemsGridColumns.NetPrice);
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(false);
        })
        pricedItemsPage.clickOutsideOfGridCell();
    })

    it('Test 7 - ensure that "Net Price ($)" grid cell throws an error when negative value is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '-1.00');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 8 - ensure that error message text is correct when  -1 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })

    it('Test 9 - ensure that "Net Price ($)" grid cell edit can be cancelled on error - negative value', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('0.00');
        })
    })

    it('FAILING !! - Test 10 - ensure that net price grid cell is highlighted when edited', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.99');
        expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeTruthy();
    })
});