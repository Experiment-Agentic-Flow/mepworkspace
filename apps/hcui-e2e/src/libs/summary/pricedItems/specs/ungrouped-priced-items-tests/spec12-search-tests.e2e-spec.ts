import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";

describe('Priced Items - Search Tests',() => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsSearchTests');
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

    beforeAll( async() => {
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

    it('Test 1 - ensure that no data is displayed when searching on "System" column', () => {
        pricedItemsPage.enterTextInSearchBox('Chilled');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 2 - ensure that correct number of rows are displayed when text in search box is cleared', () => {
        pricedItemsPage.clearTextInSearchBox();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(5);
    })

    it('FAILING !! - Test 3 - ensure that no data is displayed when searching on "Material" column', () => {
        pricedItemsPage.enterTextInSearchBox('Iron');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 4 - ensure that search box can be cleared using backspace', () => {
        pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(5);
    })

    it('FAILING !!! - Test 5 - correct number of rows are displayed when searching on "Item Type" column', () => {
        pricedItemsPage.enterTextInSearchBox('Tee');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('Test 6 - correct number of rows are displayed when searching on "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Type L')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('FAILING !! - Test 6.1 - correct number of rows are displayed when searching on "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('1')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);
    })

    it('Test 7 - ensure that no data is displayed when searched on "Size" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('4')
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
        pricedItemsPage.enterTextInSearchBox('163')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 10 - ensure that no data is displayed when searched on "Discount Multiplier" column', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 45.000);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('45.00')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, 1.000);
    })    

    it('FAILING !! - Test 11 - ensure that no data is displayed when searched on "Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('49.99')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
        pricedItemsPage.clearTextInSearchBox();
    })

    it('FAILING !! - Test 12 - ensure that no data is displayed when searched on "Net rice" column', () => {
        pricedItemsPage.enterNewValueInGridCell(4, PricedItemsGridColumns.NetPrice, 89.99);
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('89.99');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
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
        pricedItemsPage.enterTextInSearchBox('33.633')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })     
    
    it('Test 16 - ensure that no data is displayed when searching for item that does not exist', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('test')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })
})