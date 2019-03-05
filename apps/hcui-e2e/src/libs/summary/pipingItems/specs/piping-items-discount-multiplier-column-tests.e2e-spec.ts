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

    it('Test 1 - ensure that "Discount Multiplier" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,8).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })    

    it('Test 2 - ensure that new value can be entered for "Discount Multiplier"', ()=>{
        pipingItemsPage.enterNewValueInRowColumn(0,"Discount Multiplier",'9.99');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getAllCellValuesForRow(0).then((cellText)=>{
            expect(cellText[8]).toEqual('9.99');
        })
    })    

    it('Test 3 - ensure that "Discount Multiplier" grid cell throws an error when a value greater than 9.99 is entered', ()=>{
        pipingItemsPage.enterNewValueInRowColumn(0,"Discount Multiplier",'10');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.isInvalidValueErrorMessageDisplayed(0,8).then((invalidValueErrorMessage)=>{
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that "Discount Multiplier" grid cell displays cancel changes icon on error', ()=>{
        pipingItemsPage.isCancelChangesIconDisplayed(0,8).then((cancelChangesIcon)=>{
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 5 - ensure that "Discount Multiplier" grid cell edit can be cancelled on error', ()=>{
        pipingItemsPage.clickCancelChangesIcon(0,8);
        pipingItemsPage.getAllCellValuesForRow(0).then((cellText)=>{
            expect(cellText[8]).toEqual('9.99');
        })
    })
});