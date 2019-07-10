import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";
import { calculateTotalPriceForRowsDiscountChanged, calculateTotalPriceForRowsNetPriceChanged, calculateTotalPriceForRows } from "../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";

export function calculateMaterialTotalUsingData(): string {
    let materialTotal = 0;

    for (let index = 0; index <= takeoffData.length - 1; index++) {
        materialTotal = materialTotal + parseFloat(calculateTotalPriceForRows(index)[0].replace(',', ''));
    }
    return formatNumber(materialTotal, 'en-US', '1.2-2');
}

export function calculateMaterialTotalDiscountChangedUsingData(...modifiedRowNumbers): string {
    let materialTotal = 0;

    for (let index = 0; index <= takeoffData.length - 1; index++) {
        if (modifiedRowNumbers.includes(index)) {
            materialTotal = materialTotal + parseFloat(calculateTotalPriceForRowsDiscountChanged(index)[0].replace(',', ''));
        } else {
            materialTotal = materialTotal + parseFloat(calculateTotalPriceForRows(index)[0].replace(',', ''));
        }
        
    }
    return formatNumber(materialTotal, 'en-US', '1.2-2');
}

export function calculateMaterialTotalNetPriceChangedUsingData(...modifiedRowNumbers): string {
    const totalPriceForRowArray = [];

    for (let index = 0; index <= takeoffData.length - 1; index++) {
        if (modifiedRowNumbers.includes(index)) {
            totalPriceForRowArray.push(parseFloat(calculateTotalPriceForRowsNetPriceChanged(index)[0].replace(',', '')));
        } else {
            totalPriceForRowArray.push(parseFloat(calculateTotalPriceForRows(index)[0].replace(',', '')));
        }        
    }
    const materialTotal = totalPriceForRowArray.reduce((previous, current) => {
        return previous + current;
    }, 0);
    return formatNumber(materialTotal, 'en-US', '1.2-2');
}
