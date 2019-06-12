import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { GroupingDropDownList } from "../../../common_e2e_files/pages/summary/grouping-drop-down-list.page";

describe('Priced Items - Group by drawing Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsGroupByDrawingTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO.pdf';
    const fileName2 = 'E2.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);       

        const estimate = await seeder.createEstimate(estimateName,'0000001');

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName1,
            takeoffData.slice(0,20));

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName2,
            takeoffData.slice(9,30));

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of group header rows are displayed when grouped by drawing', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing);
        expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.Drawing)).toEqual(['','E1.1 - Trimble WCO','E2.1 - Trimble WCO']);
    })

    it('Test 2 - ensure that column values on group header row are correct -group 1', async () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('E1.1 - Trimble WCO')).toEqual(['', 'E1.1 - Trimble WCO','127,906.23','227.789'])
    })

    it('Test 3 - ensure that correct number of data rows are displayed for group 1', () => {
        pricedItemsPage.expandGroup('E1.1 - Trimble WCO');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(7);
        pricedItemsPage.collapseGroup('E1.1 - Trimble WCO');
    })

    it('Test 4 - ensure that column values on group header row are correct -group 2', async () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('E2.1 - Trimble WCO')).toEqual(['', 'E2.1 - Trimble WCO', '5,415.37', '31.301'])
    })

    it('Test 5 - ensure that correct number of data rows are displayed for group 2', () => {
        pricedItemsPage.expandGroup('E2.1 - Trimble WCO');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(6);
        pricedItemsPage.collapseGroup('E2.1 - Trimble WCO');
    })

    it('Test 6 - ensure that column values on group header row are correct -group 3', async () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('')).toEqual(['', '', '34,016.46', '309.522'])
    })

    it('Test 7 - ensure that correct number of data rows are displayed for group 3', () => {
        pricedItemsPage.expandGroup('');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(12);
        pricedItemsPage.collapseGroup('');
    })

    it('Test 8 - ensure that items can be ungrouped', async () => {
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.Drawing);
        expect(pricedItemsPage.getNumberOfAllGroupHeaderRows()).toEqual(0);
    })

    it('Test 9 - ensure that items can be ungrouped', async () => {
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(25);
    })
})