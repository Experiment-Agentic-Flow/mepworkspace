import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";
import { PricedItemsGridColumns } from "../../common_e2e_files/pages/summary/priced-items.page";
import { calculateTotalPriceForRowsDiscountChanged, calculateTotalPriceForRows } from "../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";

export function calculateTotalPriceSummaryUsingData(column: PricedItemsGridColumns, columnValue: string, ...modifiedRowNumbers): string {
    const arrayOfTotalPriceForRows = [];
    const modifiedRowNumbersArray = Array.from(modifiedRowNumbers);
    
    for (let index = 0; index <= takeoffData.length-1; index++) {
        if (takeoffData[index].systemName === columnValue || takeoffData[index].materialName === columnValue || 
            takeoffData[index].itemType === columnValue || takeoffData[index].manufacturerName=== columnValue)
         {
            if (modifiedRowNumbersArray.includes(index)) {
                arrayOfTotalPriceForRows.push(parseFloat(calculateTotalPriceForRowsDiscountChanged(index)[0].replace(',', '')));
            } else {
                arrayOfTotalPriceForRows.push(parseFloat(calculateTotalPriceForRows(index)[0].replace(',', '')));
            }
        }else{

        }
    }
    const totalPriceSummary = arrayOfTotalPriceForRows.reduce((previous, current) => {
        return previous + current;
    }, 0);
    return formatNumber(totalPriceSummary, 'en-US', '1.2-2');
}

