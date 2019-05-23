import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateLaborTotalOnFooter } from "../../utils/calculations-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('pricedItemsLaborTotalTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let totalLaborForRow1, totalLaborForRow2, totalLaborForRow3, expectedLaborTotal, newTotalLaborForRow2 ='';
    let rolledUpQuantityForRow2 = 0;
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
            unitLabor: 0.045,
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
            unitLabor: 0.045,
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
            quantity: 0,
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
            unitLabor: 0.000,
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

        totalLaborForRow1 = formatNumber(dataArray[2].quantity * dataArray[2].unitLabor, 'en-US', '1.3-3');

        rolledUpQuantityForRow2 = dataArray[0].quantity + dataArray[1].quantity;
        totalLaborForRow2 = formatNumber(rolledUpQuantityForRow2 * dataArray[0].unitLabor, 'en-US', '1.3-3');

        totalLaborForRow3 = formatNumber(dataArray[3].quantity * dataArray[3].unitLabor, 'en-US', '1.3-3');

        const laborTotal = parseFloat(totalLaborForRow1.replace(/,/g, '')) + parseFloat(totalLaborForRow2.replace(/,/g, '')) + parseFloat(totalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(laborTotal, 'en-US', '1.3-3');

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that default value of labor total is correct', async () => {
        const displayedLaborTotal = await calculateLaborTotalOnFooter();
        expect(displayedLaborTotal).toEqual(expectedLaborTotal);
    })

    it('Test 2 - ensure that displayed default labor total is correct', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changed for item with qty=0', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '78.000');
        expect(calculateLaborTotalOnFooter()).toEqual(expectedLaborTotal);
    })

    it('Test 4 - ensure that displayed labor total is correct when labor value is changed for item with qty=0', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test 5 - ensure that displayed labor total calculation is correct when labor value is changed for row 2', async () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '24.750');

        newTotalLaborForRow2 = formatNumber(rolledUpQuantityForRow2 * 24.750, 'en-US', '1.3-3');

        const newLaborTotal = parseFloat(totalLaborForRow1.replace(/,/g, '')) + parseFloat(newTotalLaborForRow2.replace(/,/g, '')) + parseFloat(totalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(newLaborTotal, 'en-US', '1.3-3');

        const displayedMaterialTotal = calculateLaborTotalOnFooter();

        expect(displayedMaterialTotal).toEqual(expectedLaborTotal);
    })

    it('Test 6 - ensure that displayed labor total is correct when labor value is changed', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
    })

    it('Test 7- ensure that labor total is correct when labor value is changed from 0 value', () => {
        pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.777');

        const newTotalLaborForRow3 = formatNumber(dataArray[3].quantity * 24.777, 'en-US', '1.3-3');

        const laborTotal = parseFloat(totalLaborForRow1.replace(/,/g, '')) + parseFloat(newTotalLaborForRow2.replace(/,/g, '')) + parseFloat(newTotalLaborForRow3.replace(/,/g, ''));
        expectedLaborTotal = formatNumber(laborTotal, 'en-US', '1.3-3');

        const displayedLaborTotal = calculateLaborTotalOnFooter();

        expect(displayedLaborTotal).toEqual(expectedLaborTotal);
    })

    it('Test 8 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(pricedItemsPage.getLaborTotal()).toEqual(expectedLaborTotal+' hrs');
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