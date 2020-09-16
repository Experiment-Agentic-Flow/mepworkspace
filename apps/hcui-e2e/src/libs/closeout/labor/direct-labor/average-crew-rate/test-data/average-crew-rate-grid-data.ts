export const averageCrewRateData = {
    "USData1": {
        Cost: '5.00',
        Burden: '15.000',
        Fringe: '10.00',
        TotalAfterCost: '5.00',  // = cost
        TotalAfterBurden: '5.75',   // = (cost*burden)/100 + cost
        Total: '15.75',
    },
    "USData11": {
        Cost: '0.00',
        Burden: '0.000',
        Fringe: '0.00',
        TotalAfterCost: '0.00',  // = cost
        TotalAfterBurden: '0.00',   // = (cost*burden)/100 + cost
        Total: '0.00',
    },
    "USData2": {
        Cost: '6',
        Burden: '7',
        Fringe: '5',
    },
    "USData3": {
        Cost: '301.99',
        Burden:  '1.555',
        Fringe: '11.00', 
    },
    "UKData1": {
        Cost: '10.00',
    },
    "UKData2": {
        Cost: '5',
    },
    "UKData3": {
        Cost: '7',
    },
    "UKData4": {
        Cost: '301.99',
    },
    "UKData": {
        AverageRatePerManHour: '10.00',     // ((quantity1 * cost1) + (quantity2 * cost2) + (quantity3 * cost3))/(quantity1+quantity2+quantity3)
        TotalHours: '0.300',
        TotalLaborCost: '3.00',      // = avereageRatePerManHour * totalHours
        ProjectTotal: '15.10',
    },
    "USData": {
        AverageRatePerManHour: '67.48',     // ((quantity1 * total1) + (quantity2 * total2) + (quantity3 * total3))/(quantity1+quantity2+quantity3)
        TotalHours: '8.700',
        TotalLaborCost: '137.03',       // = avereageRatePerManHour * totalHours
        ProjectTotal: '1,399.98'
    }
}

