import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal  } from "../../utils/calculations-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Material total when net price changed Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('PricedItemsMaterialTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    let expectedMaterialTotal, totalPriceForRow1, totalPriceForRow2, totalPriceForRow3, newExpectedMaterialTotal = '';
    let rolledUpQuantityForRow2, rolledUpQuantityForRow3 = 0;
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
            id: '4',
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

        totalPriceForRow1 = formatNumber(dataArray[2].quantity * dataArray[2].netPrice, 'en-US', '1.2-2');

        rolledUpQuantityForRow2 = dataArray[0].quantity + dataArray[1].quantity;
        totalPriceForRow2 = formatNumber(rolledUpQuantityForRow2 * dataArray[0].netPrice, 'en-US', '1.2-2');

        rolledUpQuantityForRow3 = dataArray[3].quantity + dataArray[4].quantity;
        totalPriceForRow3 = formatNumber(rolledUpQuantityForRow3 * dataArray[3].netPrice, 'en-US', '1.2-2');

        const materialTotal = parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, '')) + parseFloat(totalPriceForRow3.replace(/,/g, ''));

        expectedMaterialTotal = formatNumber(materialTotal, 'en-US', '1.2-2');

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that default value of material total is correct', async () => {
        const displayedMaterialTotal = await calculateMaterialTotal();
        expect(displayedMaterialTotal).toEqual(expectedMaterialTotal);
    })

    it('Test 2 - ensure that correct material total is displayed', () => {
        expect(pricedItemsPage.getMaterialTotal()).toEqual('$' + expectedMaterialTotal);
    })

    it('Test 3 - ensure that displayed material total is correct when net price is changed for row 3', async () => {
        pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.NetPrice, '99.99');

        const displayedMaterialTotal = await calculateMaterialTotal();

        const newTotalPriceForRow3 = formatNumber(rolledUpQuantityForRow3 * 99.99, 'en-US', '1.2-2');
        const materialTotal = parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, '')) + parseFloat(newTotalPriceForRow3.replace(/,/g, ''));

        newExpectedMaterialTotal = formatNumber(materialTotal, 'en-US', '1.2-2');

        expect(displayedMaterialTotal).toEqual(newExpectedMaterialTotal);
    })

    it('Test 4 - ensure that correct material total is displayed when net price is changed for row 3', () => {
        expect(pricedItemsPage.getMaterialTotal()).toEqual('$'+newExpectedMaterialTotal);
    })

    // it('Test 3 - ensure that material total is correct when net price is changed when items are grouped', () => {
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System);
    //     pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.NetPrice, 99.99);  //row 17 when ungrouped
    //     pricedItemsPage.enterNewValueInGridCell(27, PricedItemsGridColumns.NetPrice, 99.99); //row 5 when ungrouped
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     //net price is changed for 0th row in the previous test. So that needs to be added in the modified rows list
    //     expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalNetPriceChangedUsingData(0, 5, 17));
    // })

    // it('Test 4 - ensure that material total calculation is correct when net price is changed for multiple items when multi-grouped', () => {
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
    //     pricedItemsPage.expandGroup('Chilled Water (Return)');
    //     pricedItemsPage.expandGroup('Chilled Water (Return),Bronze')
    //     pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, 23.33);    //row 16 when ungrouped
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.Material);
    //     //again include all previously changed rows 
    //     expect(calculateMaterialTotal()).toEqual(calculateMaterialTotalNetPriceChangedUsingData(0, 5, 17, 16));
    // })
})