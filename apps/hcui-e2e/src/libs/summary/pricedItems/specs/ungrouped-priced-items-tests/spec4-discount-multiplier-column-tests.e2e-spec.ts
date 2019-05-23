import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";

describe('Priced Items - Discount Multiplier Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsDiscountMultiplierColumnTests');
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
            netPrice: 0.00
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
            netPrice: 4.02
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

    it('Test 1 - ensure that "Discount Multiplier" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that new value can be entered for "Discount Multiplier"', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.000');
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.000');
        })
    })

    it('Test 3 - ensure that an error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.DiscountMultiplier, '-1.000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that correct error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number greater than or equal to 0');
        })
    })

    it('Test 5 - ensure that "Discount Multiplier" edit can be cancelled when set to -1', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('1.000');
        })
    })

    it('Test 6 - ensure that "Discount Multiplier" is blank when list price is 0', () => {
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('');
        })
    })

    it('Test 7 - ensure that "Discount Multiplier" grid cell is not editable when list price is 0', () => {
        pricedItemsPage.isGridCellEditable(1, PricedItemsGridColumns.DiscountMultiplier).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(false);
        })
    })

    it('FAILING !! - Test 8 - ensure that discount multiplier grid cell is highlighted when discount multiplier is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeTruthy();
    })
});