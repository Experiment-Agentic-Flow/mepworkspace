import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed,  isCorrectDiscountMultiplierDisplayed, recalculateTotalPrice } from "../utils/calculations-helper.util";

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

    it('Test 1 - ensure that correct value is displayed in total price column', ()=>{
       expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    })   

    it('Test 2 - ensure that total price is calculated correctly', ()=>{
        pipingItemsPage.getAllCellValuesForRow(0).then((allCellValues)=>{
            const totalPrice = allCellValues[12];
            expect(totalPrice).toEqual('16.00');
        })
     }) 

    it('Test 3 - ensure that discount multiplier is calculated correctly when net price is changed', ()=>{
        pipingItemsPage.enterNewValueInRowColumn(0,"Net Price",'10.00');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getAllCellValuesForRow(0).then((allCellValues)=>{
            const discountMultiplier = allCellValues[8];
            expect(discountMultiplier).toEqual('5.00')
        })
    })  
    
    it('Test 4 - ensure that discount multiplier column is updated correctly after net price is changed', ()=>{
        expect(isCorrectDiscountMultiplierDisplayed(0)).toBeTruthy();
    }) 

    it('Test 5 - ensure that total price is correct after net price is changed', ()=>{
        pipingItemsPage.getAllCellValuesForRow(0).then((allCellValues)=>{
            const totalPrice = allCellValues[12];
            expect(totalPrice).toEqual('100.00')
        })
    }) 

    it('Test 6 - ensure that total price column is updated correctly after net price is changed', ()=>{
        expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    }) 
    
})