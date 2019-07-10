import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { browser } from "protractor";

describe('Priced Items - Ungrouping Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName =  generateUniqueName('PricedItemsUngroupingTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        browser.sleep(5000)
        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
    });

    afterAll(()=>{
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that data can be ungrouped by dragging and dropping a column', ()=>{
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getColumnHeadersInGrid().then((headerText)=>{
            expect(headerText).toEqual([' ',
            '',
            'System',            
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
        });
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    });
    
    it('Test 2 - ensure that data can be ungrouped by right clicking on a group and selecting ungroup', ()=>{
        pricedItemsPage.ungroupColumn(PricedItemsGridColumns.Material);
        pricedItemsPage.getColumnHeadersInGrid().then((headerText)=>{
            expect(headerText).toEqual([' ',
            '',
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
        });
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
    })  

    it('Test 3 - ensure that data can be ungrouped by right clicking on a group and selecting ungroup all', ()=>{
        pricedItemsPage.ungroupAllColumns(PricedItemsGridColumns.Material);
        pricedItemsPage.getColumnHeadersInGrid().then((headerText)=>{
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
        });
    });
});