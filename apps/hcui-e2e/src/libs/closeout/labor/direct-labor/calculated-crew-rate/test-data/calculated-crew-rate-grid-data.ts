export const calculatedCrewRateData = {
    "USData1": {
        Description: 'Foreman',
        Quantity: '0',
        Cost: '299.99',
        TotalAfterCost: '299.99',  // = cost
        Burden: '1.333',
        TotalAfterBurden: '303.99',   // = (cost*burden)/100 + cost
        Fringe: '7.51',
        Total: '311.50',      // = cost + (cost*burden)/100 + fringe 
    },
    "USData2": {
        Description: 'Journeyman',
        Quantity: '1',
        Cost: '100.00',
        Burden: '2.999',
        Fringe: '4.55',
        Total: '107.55',      // = cost + (cost*burden)/100 + fringe
    },
    "USData3": {
        Description: 'Apprentice',
        Quantity: '2',
        Cost: '45.00',
        Burden: '1.000',
        Fringe: '1.99',
        Total: '47.44',      // = cost + (cost*burden)/100 + fringe
    },
    "USData4": {
        Quantity: '2',
        Cost: '301.99',
        Burden: '1.555',
        Fringe: '11.00',
    },
    "USData":{
        AverageRatePerManHour: '67.48',     // ((quantity1 * total1) + (quantity2 * total2) + (quantity3 * total3))/(quantity1+quantity2+quantity3)
        TotalHours: '8.700',
        TotalLaborCost: '587.08',       // = avereageRatePerManHour * totalHours
        ProjectTotal: '1,850.03'
    },
    "USData11": {
        Description: 'Foreman',
        Quantity: '0',
        Cost: '0.00',
        TotalAfterCost: '0.00',  // = cost
        Burden: '0.00',
        TotalAfterBurden: '0.00',   // = (cost*burden)/100 + cost
        Fringe: '0.00',
        Total: '0.00',      // = cost + (cost*burden)/100 + fringe 
    },

    "UKData1": {
        Description: 'Foreman',
        Quantity: '0',
        Cost: '299.99',
    },
    "UKData2": {
        Description: 'Journeyman',
        Quantity: '1',
        Cost: '100.00',
    },
    "UKData3": {
        Description: 'Apprentice',
        Quantity: '2',
        Cost: '45.00',
    },
    "UKData4": {
        Quantity: '2',
        Cost: '301.99',
    },
    "UKData": {
        AverageRatePerManHour: '63.33',     // ((quantity1 * cost1) + (quantity2 * cost2) + (quantity3 * cost3))/(quantity1+quantity2+quantity3)
        TotalHours: '0.300',
        TotalLaborCost: '19.00',      // = avereageRatePerManHour * totalHours
        ProjectTotal: '31.10',
    },
}


