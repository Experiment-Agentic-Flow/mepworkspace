import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";

export function calculateLaborTotalUsingData(...modifiedRows): string {
    const laborTotalForRows = [];
    for (let rowIndex = 0; rowIndex < takeoffData.length - 1; rowIndex++) {
        if (modifiedRows.includes(rowIndex)) {
            if (takeoffData[rowIndex].unitLabor === 0.000 || takeoffData[rowIndex].quantity === 0) {
                laborTotalForRows.push(0.000)
            } else {
                laborTotalForRows.push(takeoffData[rowIndex].quantity * takeoffData[rowIndex].changedLabor)
            }
        } else {
            laborTotalForRows.push(parseFloat(calculateLaborTotalForRow(rowIndex)));
        }
    }

    const laborTotal = laborTotalForRows.reduce((previous, current) => {
        return previous + current;
    }, 0);
    return formatNumber(laborTotal, 'en-US', '1.3-3');
}

export function calculateLaborTotalForRow(row): string {    
        if (takeoffData[row].unitLabor === 0.000 || takeoffData[row].quantity === 0) {
            return '0.000';
        } else {
            return formatNumber(takeoffData[row].quantity * takeoffData[row].unitLabor,'en-US','1.3-3');
        }
}