import { PipingItemsPage } from "../pages/piping-items.page";
import { promise } from "protractor";

export function recalculateTotalPrice(row): promise.Promise<number> {
    const pipingItemsPage = new PipingItemsPage();

    return pipingItemsPage.getAllCellValuesForRow(row).then((allCellValues) => {
        const quantity = parseFloat(allCellValues[7]);
        const discountMultiplier = parseFloat(allCellValues[9]);
        const price = parseFloat(allCellValues[8])

        const totalPrice = quantity * discountMultiplier * price;
        return totalPrice;
    })
}

export function isCorrectTotalPriceDisplayed(row): promise.Promise<boolean> {
    const pipingItemsPage = new PipingItemsPage();

    return pipingItemsPage.getAllCellValuesForRow(row).then((allCellValues)=>{
        const actualTotalPrice = parseFloat(allCellValues[13]);

        return recalculateTotalPrice(row).then((expectedTotalPrice)=>{
            if(expectedTotalPrice === actualTotalPrice) return true;
            else return false;
        })
    })
}

export function recalculateDiscountMultiplier(row) : any { 
    const pipingItemsPage = new PipingItemsPage();

    return pipingItemsPage.getAllCellValuesForRow(row).then((allCellValues)=>{
        const netPrice = parseFloat(allCellValues[10]);
        const listPrice = parseFloat(allCellValues[8]);

        const recalculatedDiscountMultiplier = netPrice / listPrice;
        return recalculatedDiscountMultiplier
    })
}

export function isCorrectDiscountMultiplierDisplayed(row): promise.Promise<boolean> {
    const pipingItemsPage = new PipingItemsPage();

    return pipingItemsPage.getAllCellValuesForRow(row).then((allCellValues)=>{
        const actualDiscountMultiplier = parseFloat(allCellValues[9]);
        
        return recalculateDiscountMultiplier(row).then((expectedDiscountMultiplier)=>{
            if(expectedDiscountMultiplier === actualDiscountMultiplier) return true;
            else return false;
        })
    })
}