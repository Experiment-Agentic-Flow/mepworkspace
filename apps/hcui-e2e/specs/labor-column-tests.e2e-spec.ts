import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Labor column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsLaborColumnTests');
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
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that "Labor (hrs)" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.Labor).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that "Total Labor (hrs)" is calculated correctly when Labor is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.Labor, '24.000')
        pricedItemsPage.getRequiredCellValue(3, PricedItemsGridColumns.TotalLabor).then((totalLabor) => {
            expect(totalLabor).toEqual('18,936.000');
        })
    })

    it('Test 3 - ensure that "Labor (hrs)" can be 0', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.000')
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalLabor).then((totalLabor) => {
            expect(totalLabor).toEqual(formatNumber(takeoffData[1].changedLabor,'en-US','1.3-3'));
        })
    })

    it('Test 3 - ensure that cancel changes icon is displayed when "Labor (hrs)" is set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '-1.00')
        expect(pricedItemsPage.isCancelChangesIconDisplayed()).toBeTruthy();
    })

    it('Test 4 - ensure that invalid error message is displayed when "Labor (hrs)" is set to -1', () => {
        expect(pricedItemsPage.isInvalidValueErrorMessageDisplayed()).toBeTruthy();
    })

    it('Test 5 - ensure that invalid error message text is correct when "Labor (hrs)" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessage) => {
            expect(errorMessage).toEqual('Labor must be a value of 0.0 or greater');
        })
    })
});