import { PricedItemsPage } from "../pages/priced-items.page";
import { promise } from "protractor";

export function recalculateTotalPrice(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row,'quantity-value').then((quantityValue)=>{
        const quantity = parseFloat(quantityValue);
        return pricedItemsPage.getRequiredCellValue(row, 'price-value').then((priceValue)=>{
            const price = parseFloat(priceValue);

            return pricedItemsPage.getRequiredCellValue(row, 'discount-multiplier-value').then((discount)=>{
                const discountMultiplier = parseFloat(discount);
                let totalPrice : string;
                totalPrice = (quantity * price * discountMultiplier).toFixed(2);
                return totalPrice;
            })
        })
    })
}

export function isCorrectTotalPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, 'total-price-value').then((actualTotalPrice)=>{
        return recalculateTotalPrice(row).then((expectedTotalPrice)=>{
            if(expectedTotalPrice === actualTotalPrice) return true;
            else return false;
        })
    })
}

export function recalculateDiscountMultiplier(row) : promise.Promise<string> { 
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row,'net-price-value').then((netPriceValue)=>{
        const netPrice = parseFloat(netPriceValue);
        return pricedItemsPage.getRequiredCellValue(row, 'price-value').then((priceValue)=>{
            const price = parseFloat(priceValue);
            let recalculatedDiscountMultiplier : string;
            recalculatedDiscountMultiplier = (netPrice / price).toFixed(3);
            return recalculatedDiscountMultiplier
        })       
    })
}

export function isCorrectDiscountMultiplierDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, 'discount-multiplier-value').then((actualDiscountMultiplier)=>{
       
        return recalculateDiscountMultiplier(row).then((expectedDiscountMultiplier)=>{
            if(expectedDiscountMultiplier === actualDiscountMultiplier) return true;
            else return false;
        })
    })
}

export function recalculateNetPrice(row) : promise.Promise<string> { 
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row,'price-value').then((priceValue)=>{
        const price = parseFloat(priceValue);
        return pricedItemsPage.getRequiredCellValue(row, 'discount-multiplier-value').then((discountMultiplierValue)=>{
            const discountMultiplier = parseFloat(discountMultiplierValue);
            let recalculatedNetPrice : string;
            recalculatedNetPrice = (price * discountMultiplier).toFixed(2);
            return recalculatedNetPrice;
        })       
    })
}

export function isCorrectNetPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, 'net-price-value').then((actualNetPrice)=>{
       
        return recalculateNetPrice(row).then((expectedNetPrice)=>{
            if(expectedNetPrice === actualNetPrice) return true;
            else return false;
        })
    })
}