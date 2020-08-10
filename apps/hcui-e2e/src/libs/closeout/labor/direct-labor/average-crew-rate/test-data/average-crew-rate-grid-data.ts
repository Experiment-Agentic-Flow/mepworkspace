export const averageCrewRateData = {
    "USData1": {
        Fringe: '10',
        Cost: '5',
        Burden: '15',
        TotalAfterCost: '5.00',  // = cost
        TotalAfterBurden: '5.75',   // = (cost*burden)/100 + cost
        Total: '15.75',
        
    },
    "USData2": {
        Fringe: '5',
        Cost: '6',
        Burden: '7',
      
    },
    "UKData1": {
               Cost  : '10',
        },
    "UKData2": {
                Cost: '5',
            },
            "UKData3": {
                Cost: '7',
            },

  "UKData": {
        AverageRatePerManHour: '10.00',     // ((quantity1 * cost1) + (quantity2 * cost2) + (quantity3 * cost3))/(quantity1+quantity2+quantity3)
        TotalHours: '0.300',
        TotalLaborCost: '3.00',      // = avereageRatePerManHour * totalHours
        ProjectTotal: '14.65',
   

},

"USData":{
    AverageRatePerManHour: '67.48',     // ((quantity1 * total1) + (quantity2 * total2) + (quantity3 * total3))/(quantity1+quantity2+quantity3)
    TotalHours: '8.700',
    TotalLaborCost: '137.03',       // = avereageRatePerManHour * totalHours
    ProjectTotal: '1,399.98'
}}

