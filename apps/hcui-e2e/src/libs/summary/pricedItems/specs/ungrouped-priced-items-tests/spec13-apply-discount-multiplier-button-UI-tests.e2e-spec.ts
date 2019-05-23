import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";

describe('Priced Items - Apply discount multiplier button Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierButtonTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '1',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '2',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '3',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '4',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '5',
            fittingEntryId: "3",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        },
        {
            id: '6',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: '',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '7',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: '',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        }]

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
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that apply discount multiplier button is not displayed by default', () => {
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 2 - ensure that apply discount multiplier button is displayed when a row is selected', async() => {
        await pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that apply discount multiplier button text is correct when a row is selected', () => {
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 1 item(s)');
    })

    it('Test 4 - ensure that apply discount multiplier button is not displayed when no row is selected', () => {
        pricedItemsPage.unselectRows(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 5 - ensure that apply discount multiplier button text is correct when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 5 item(s)');
    })

    it('Test 6 - ensure that apply discount multiplier button text is correct when a row is unselected', () => {
        pricedItemsPage.unselectRows(3);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 4 item(s)');
    })

    it('Test 7 - ensure that apply discount multiplier button is not displayed when all rows are unselected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.unselectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    // it('Test 8 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped', () => {
    //     pricedItemsPage.selectAllRows();
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    // });

    // it('Test 9 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped and some rows are unselected', () => {
    //     pricedItemsPage.expandGroup("Chilled Water (Return)");
    //     pricedItemsPage.unselectRows(0, 1, 2, 3, 4, 5)
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 24 item(s)");
    // })

    // it('Test 10 - ensure that apply discount multiplier button text is correct when all rows are selected and items are ungrouped', () => {
    //     pricedItemsPage.selectAllRows();
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    //     pricedItemsPage.unselectAllRows();
    // })

    // it('Test 11 - ensure that apply discount multiplier button text is correct when items are grouped and all rows are selected', () => {
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.selectAllRows();
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    // })

    // it('Test 12 - ensure that apply discount multiplier is not displayed when none of the rows are selected when groups are grouped', () => {
    //     pricedItemsPage.unselectAllRows();
    //     expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    // })
})