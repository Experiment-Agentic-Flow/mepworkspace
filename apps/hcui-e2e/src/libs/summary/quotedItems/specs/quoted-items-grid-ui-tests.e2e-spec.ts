import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { QuotedItemsPage } from "../pages/quoted-items.page";
import { SummaryPage } from "../../pages/summary.page";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Quoted Items Tests', () => {
    const quotedItemsPage = new QuotedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const summaryPage = new SummaryPage();
    const estimateName = 'QuotedItemsUITests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        summaryPage.clickQuotedItemsLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that items from takeoff grid has correct number of columns', ()=>{
        expect(quotedItemsPage.getNumberOfColumnsInItemsFromTakeoffGrid()).toEqual(2);
    })

    it('Test 2 - ensure that grid column headers are correct', ()=>{
        expect(quotedItemsPage.getHeadresForItemsFromTakeoffGrid()).toEqual([ 'Item Name', 'Qty' ]);
    })

    it('Test 3 - ensure that correct number of group categories are displayed', ()=>{
        expect(quotedItemsPage.getNumberOfAllGroupCategoryHeaderRows()).toEqual(4);
    })

    it('Test 4 - ensure that correct number of items are displayed in Equipment group category', ()=>{
        expect(quotedItemsPage.getNumberOfItemsInAGroupCategory('Equipment')).toEqual(3);
    })

    it('Test 5 - ensure that item names are correct in Equipment group category', ()=>{
        expect(quotedItemsPage.getAllItemNamesFromAGroupCategory('Equipment')).toEqual([ 'Another quoted item with a very very very very very long description',
        'Another quoted item',
        'Another quoted item' ]);
    })

    it('Test 6 - ensure that item quantities are correct in Equipment group category', ()=>{
        expect(quotedItemsPage.getAllQuantitiesFromAGroupCategory('Equipment')).toEqual([ '7','1','1' ]);
    })

    it('Test 7 - ensure that item names are correct in Quoted item group category', ()=>{
        expect(quotedItemsPage.getAllItemNamesFromAGroupCategory('Quoted item')).toEqual([ 'Another quoted item']);
    })

    it('Test 8 - ensure that item quantities are correct in Quoted item group category', ()=>{
        expect(quotedItemsPage.getAllQuantitiesFromAGroupCategory('Quoted item')).toEqual([ '23' ]);
    })

    it('Test 9 - ensure that a group category can be collapsed', ()=>{
        quotedItemsPage.collapseGroup.click();
        expect(quotedItemsPage.getNumberOfItemsInAGroupCategory('Equipment')).toEqual(0);
    })

    it('Test 10 - ensure that a group category can be expanded', ()=>{
        quotedItemsPage.expandGroup.click();
        expect(quotedItemsPage.getNumberOfItemsInAGroupCategory('Equipment')).toEqual(3);
    })
})