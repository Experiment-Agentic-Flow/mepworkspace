import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";

const dateFormat = require('dateformat');

describe('Piping Items Tests', () => {
    const pipingItemsPage = new PipingItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PipingItemsTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })    

    it('Test 1 - ensure that "Net Price ($)" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(1,10).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })    

    it('Test 2 - ensure that "Net Price ($)" grid cell throws an error when a value greater than 99,999.0 is entered', ()=>{
        pipingItemsPage.enterNewValueInRowColumn(0,"Net Price",'100000');
        pipingItemsPage.isInvalidValueErrorMessageDisplayed(0,10).then((invalidValueErrorMessage)=>{
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 3 - ensure that "Net Price ($)" grid cell displays cancel changes icon on error', ()=>{
        pipingItemsPage.isCancelChangesIconDisplayed(0,10).then((cancelChangesIcon)=>{
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 4 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', ()=>{
        pipingItemsPage.clickCancelChangesIcon(0,10);
        pipingItemsPage.getAllCellValuesForRow(0).then((cellText)=>{
            expect(cellText[10]).toEqual('2.00');
        })
    })

    it('Test 5 - ensure that new value can be entered for "Net Price ($)"', ()=>{
        pipingItemsPage.enterNewValueInRowColumn(1,"Net Price",'5432');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getAllCellValuesForRow(1).then((cellText)=>{
            expect(cellText[10]).toEqual('5432.00');
        })
    })

    it('Test 6 - ensure that "Net Price ($)" grid cell is defaulted to 1 when blanked out ', ()=>{
        pipingItemsPage.clearGridUsingBackspace(1,10);
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getAllCellValuesForRow(1).then((cellText)=>{
            expect(cellText[10]).toEqual('1');
        })

    })
});