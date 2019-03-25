import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow, calculateTotalLaborSummary } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Ungrouping Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsUngroupingTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.Material);
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that data can be ungrouped by dragging and dropping a column', ()=>{
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.System);
        pricedItemsPage.getColumnHeadersInPricedItemsGrid().then((headerText)=>{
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
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);

    })  
    
    it('Test 2 - ensure that data can be ungrouped by right clicking on a group and selecting ungroup', ()=>{
        pricedItemsPage.ungroupColumn(PricedItemsGridColumns.Material);
        pricedItemsPage.getColumnHeadersInPricedItemsGrid().then((headerText)=>{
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
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.Material);
    })  

    it('Test 3 - ensure that data can be ungrouped by right clicking on a group and selecting ungroup all', ()=>{
        pricedItemsPage.ungroupAllColumns(PricedItemsGridColumns.Material);
        pricedItemsPage.getColumnHeadersInPricedItemsGrid().then((headerText)=>{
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
    })
    
    it('FAILING !! - Test 4 - ensure that correct menus are enabled when clicked on a header',()=>{
        expect(pricedItemsPage.getAllDisabledRightClickMenus(PricedItemsGridColumns.System)).toEqual(['Clear Sorting','Ungroup All']);
    })    
});