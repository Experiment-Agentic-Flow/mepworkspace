import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, GridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed,  isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Changing Discount Multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'pricedItemsChangingDiscountMultiplierTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that net price is calculated correctly when discount multiplier is changed', ()=>{
        pricedItemsPage.enterNewValueInGridCell(0,"discount-multiplier-value",'9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0,GridColumns.NetPrice).then((netPrice)=>{
            expect(netPrice).toEqual('29.97');
        })
    })  
    
    it('Test 2 - ensure that net price column is updated correctly after discount multiplier is changed', ()=>{
        expect(isCorrectNetPriceDisplayed(0)).toBeTruthy();
    }) 

   it('Test 3 - ensure that total price is correct after discount multiplier is changed', ()=>{
        pricedItemsPage.getRequiredCellValue(0, GridColumns.TotalPrice).then((totalPrice)=>{
            expect(totalPrice).toEqual('299.70')
        })
    }) 

    it('Test 4 - ensure that total price column is updated correctly after net price is changed', ()=>{
        expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    })
    
    it('Test 5 - ensure that net price is  is rounded up to nearest value when net price is changed', ()=>{
        pricedItemsPage.enterNewValueInGridCell(0,"discount-multiplier-value",'99.966');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0,GridColumns.NetPrice).then((netPrice)=>{
            expect(netPrice).toEqual('299.90');
        })
    })
})