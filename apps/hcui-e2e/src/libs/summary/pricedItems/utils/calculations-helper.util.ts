import { PricedItemsPage } from "../pages/priced-items.page";
import { promise } from "protractor";

export function recalculateTotalPrice(row): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row,'quantity-value').then((quantityValue)=>{
        const quantity = parseFloat(quantityValue);
        return pricedItemsPage.getRequiredCellValue(row, 'price-value').then((priceValue)=>{
            const price = parseFloat(priceValue);
            return pricedItemsPage.getRequiredCellValue(row, 'discount-multiplier-value').then((discount)=>{
                const discountMultiplier = parseFloat(discount);
                const totalPrice = quantity * price * discountMultiplier;
                return totalPrice;
            })
        })
    })
}

export function isCorrectTotalPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, 'total-price-value').then((totalPriceValue)=>{
        const actualTotalPrice = parseFloat(totalPriceValue);

        return recalculateTotalPrice(row).then((expectedTotalPrice)=>{
            if(expectedTotalPrice === actualTotalPrice) return true;
            else return false;
        })
    })
}

export function recalculateDiscountMultiplier(row) : any { 
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row,'net-price-value').then((netPriceValue)=>{
        const netPrice = parseFloat(netPriceValue);
        return pricedItemsPage.getRequiredCellValue(row, 'price-value').then((priceValue)=>{
            const price = parseFloat(priceValue);
            const recalculatedDiscountMultiplier = netPrice / price;
            return recalculatedDiscountMultiplier
        })       
    })
}

export function isCorrectDiscountMultiplierDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, 'discount-multiplier-value').then((discountMultiplier)=>{
        const actualDiscountMultiplier = parseFloat(discountMultiplier);
        
        return recalculateDiscountMultiplier(row).then((expectedDiscountMultiplier)=>{
            if(expectedDiscountMultiplier === actualDiscountMultiplier) return true;
            else return false;
        })
    })
}