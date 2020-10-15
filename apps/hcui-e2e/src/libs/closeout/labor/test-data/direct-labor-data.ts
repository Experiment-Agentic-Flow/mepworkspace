export const directLaborData = {
    "UKData1": {
        Cost: '10',
    },
    "UKData2": {
        Quantity: '1',
        Cost: '10',
    },
    "EditUKData1":{
        Cost: '15',
    },
    "EditUKData2":{
        Quantity: '1',
        Cost: '15',
    },
    "UKDataDefaultDirectLabor": {
        TotalHours: '2.500',
        TotalCost: '0.00',
        ProjectTotal: '636.00',
        TotalLaborHours: '2.500',
        AverageRatePerManHour: '0.00'
    },
    "UKDataAvgAndCalcCrewRate": {
        AverageRatePerManHour: '10.00',     // ((quantity1 * total1) + (quantity2 * total2) + (quantity3 * total3))/(quantity1+quantity2+quantity3)
        TotalHours: '2.500',
        TotalLaborCost: '25.00',            // = avereageRatePerManHour * totalHours
        ProjectTotal: '661.00',
        TotalCost: '25.00'
    },
    "UKDataDirectLabor": {
        TotalHours: '2.500',
        TotalCost: '25.00',
        ProjectTotal: '661.00'
    },
    "USData1": {
        Fringe: '15',
        Cost: '10',
        Burden: '5',

    },
    "USData2": {
        Quantity: '1',
        Fringe: '15',
        Cost: '10',
        Burden: '5',

    },
    "EditUSData1CalcCrewRate":{
        Quantity: '1',
        Fringe: '25',
        Cost: '15',
        Burden: '10',
    },
    "EditUSData1AvgCrewRate":{
        Fringe: '25',
        Cost: '15',
        Burden: '10',
    },
    "USDataDefaultDirectLabor": {
        TotalCost: '0.00',
        TotalHours: '0.450',
        ProjectTotal: '76.00',
        TotalLaborHours: '0.450',
        AverageRatePerManHour: '0.00'
    },
    "USDataAvgAndCalcCrewRate": {
        AverageRatePerManHour: '25.50',     // ((quantity1 * total1) + (quantity2 * total2) + (quantity3 * total3))/(quantity1+quantity2+quantity3)
        TotalHours: '0.450',
        TotalLaborCost: '11.48',            // = avereageRatePerManHour * totalHours
        ProjectTotal: '87.48',
        TotalCost: '11.48'
    },
    "USDataDirectLabor": {
        TotalHours: '0.450',
        TotalCost: '11.48',
        ProjectTotal: '87.48'
    }
}

