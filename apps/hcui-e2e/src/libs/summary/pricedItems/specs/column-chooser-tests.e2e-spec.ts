
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed,  isCorrectDiscountMultiplierDisplayed, recalculateTotalPrice } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Hiding and displaying columns tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsColumnsChooserTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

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
        pricedItemsPage.getRequiredCellValue(0,'total-price-value').then((totalPrice)=>{
            expect(totalPrice).toEqual('16.00');
        })
     }) 

    it('Test 3 - ensure that discount multiplier is calculated correctly when net price is changed', ()=>{
        pricedItemsPage.enterNewValueInGrdiCell(0,"net-price-value",'10.00');
        pricedItemsPage.clickOutsideOfGrdiCell();
        pricedItemsPage.getRequiredCellValue(0,'discount-multiplier-value').then((discountMultiplier)=>{
            expect(discountMultiplier).toEqual('5.000');
        })
    })  
    
    it('Test 4 - ensure that discount multiplier column is updated correctly after net price is changed', ()=>{
        expect(isCorrectDiscountMultiplierDisplayed(0)).toBeTruthy();
    }) 

   it('Test 5 - ensure that total price is correct after net price is changed', ()=>{
        pricedItemsPage.getRequiredCellValue(0, 'total-price-value').then((totalPrice)=>{
            expect(totalPrice).toEqual('100.00')
        })
    }) 

    it('Test 6 - ensure that total price column is updated correctly after net price is changed', ()=>{
        expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    })
    
})