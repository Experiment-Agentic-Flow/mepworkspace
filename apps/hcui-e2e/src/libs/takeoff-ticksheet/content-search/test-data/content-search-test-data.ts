export const contentSearchTestData = {
    "ContentSearchData1": {
        system: 'Circuit Protection',
        takeoffListItem: 'Circuit Breakers-Circuit Protection',
        searchKey: 'CTSR50/0100/0075HDG',

        takeoffList: 'Circuit Breakers',       
        catalogNumber: 'CTSR50/0100/0075HDG',
        itemName: 'Metsec CTSR50/0100/0075HDG Str Reducer',
        size: '100-75x50mm',
        quantity: 1.00,
        validateQuantity: '1.00',
        price: '211.63',
        discountMultiplier: '1.000',
        netPrice: '211.63',
        pricePer: 'EACH',
        labourHrs: '0.150',
        totalPrice: '211.63',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '0.150',    // quantity * laborHrs
    },
    "ContentSearchData11": {
        system: 'Branch Wiring',
        takeoffListItem: 'Knockout Filler Liquidight',
        searchKey: '5710',
        priceLabourUnit:'100',
        takeoffList: 'Knockout Filler Liquidight',       
        catalogNumber: '5710',
        itemName: 'Knockout Filler Liquidight',
        size: '1/2',
        quantity: 1.00,
        validateQuantity: '1.00',
        price: '450.22',
        discountMultiplier: '1.000',
        netPrice: '450.22',
        pricePer: 'Count',
        labourHrs: '2.000',
        totalPrice: '4.50',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '0.020',    // quantity * laborHrs
      
    },
    "ContentSearchData13": {
        system: 'Branch Wiring',
        takeoffListItem: 'Knockout Filler Liquidight',
        searchKey: '5710',
        priceLabourUnit:'100',
        takeoffList: 'Knockout Filler Liquidight',       
        catalogNumber: '5710',
        itemName: 'Knockout Filler Liquidight',
        size: '1/2',
        quantity: 1.00,
        validateQuantity: '1.00',
        price: '450.22',
        discountMultiplier: '1.000',
        netPrice: '450.22',
        pricePer: 'Count',
        labourHrs: '2.000',
        totalPrice: '450.22',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '2.000',    // quantity * laborHrs
      
    },
    "ContentSearchData12": {
        system: 'Branch Wiring',
        takeoffListItem: 'Chase Nipple - Aluminum',
        searchKey: '844AL',
        priceLabourUnit:'100',
        takeoffList: 'Chase Nipple - Aluminum',       
        catalogNumber: '844AL',
        itemName: 'Chase Nipple - Aluminum',
        size: '1',
        quantity: 1.00,
        validateQuantity: '1.00',
        price: '1,374.83',
        discountMultiplier: '1.000',
        netPrice: '1,374.83',
        pricePer: 'Count',
        labourHrs: '6.000',
        totalPrice: '1,374.83',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '6.000',    // quantity * laborHrs
      
    },
    "ContentSearchData2": {
        system: 'Circuit Protection',
        takeoffListItem: 'Circuit Breakers-Circuit Protection',
        searchKey: '25GIT',

        takeoffList: 'Circuit Breakers',       
        catalogNumber: 'CTSR50/0100/0075HDG',
        itemName: 'G/Brook 25GIT Inspection Tee 25mm Glv',
        size: '25mm',
        quantity: 3.00,
        price: '79.77',
        discountMultiplier: '1.000',
        netPrice: '79.77',
        pricePer: 'EACH',
        labourHrs: '0.000',
        totalPrice: '239.31',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '0.000',    // quantity * laborHrs
      },
      "ContentSearchData3": {
        system: 'Circuit Protection',
        takeoffListItem: 'Circuit Breakers-Circuit Protection',
        searchKey: 'CTSR50/0100/0075HDG',

        //CTSR50/0100/0075HDG
        takeoffList: 'Circuit Breakers',       
        catalogNumber: 'CTSR50/0100/0075HDG',
        itemName: 'Metsec CTSR50/0100/0075HDG Str Reducer',
        size: '100-75x50mm',
        quantity: 2.00,
        price: '211.63',
        discountMultiplier: '1.000',
        netPrice: '211.63',
        pricePer: 'EACH',
        labourHrs: '0.150',
        totalPrice: '211.63',       // (quantity * netPrice * discountMultiplier) in take-off grid
        totalLabourHrs: '0.150',    // quantity * laborHrs
      },
    "CreateNewItemData1": {
        system: 'Circuit Protection',
        takeoffListItem: 'Circuit Breakers-Circuit Protection',
        quantity: 78.00,

        itemName: 'CustomItem1',
        sizeOne: '1/4',
        sizeTwo: '3/8',
        sizeThree: '3/4',
        price: '45.00',
        labour: '12.000',
        lengthBased: true,
        
        takeoffList: 'Circuit Breakers', 
        catalogNumber: '',
        size: '1/4x3/8x3/4',
        validateQuantity: '78.00',
        discountMultiplier: '1.000',
        netPrice: '45.00',
        pricePer: 'pipe',
        labourHrs: '12.000',
        totalPrice: '3,510.00',
        totalLabourHrs: '936.000',
        
        itemType: 'Custom Item',
        manufacturerName: '',
        vendor: '',
    },
    "CreateNewItemData2": {
        system: 'Circuit Protection',
        takeoffListItem: 'Circuit Breakers-Circuit Protection',
        quantity: 78.00,

        itemName: 'CustomItem2',
        sizeOne: '1',
        sizeTwo: '2',
        sizeThree: '3',
        price: '5.99',
        labour: '25.000',
        lengthBased: false,
        
        takeoffList: 'Circuit Breakers', 
        catalogNumber: '',
        size: '1x2x3',
        validateQuantity: '78.00',
        discountMultiplier: '1.000',
        netPrice: '5.99',
        pricePer: 'EACH',
        labourHrs: '25.000',
        totalPrice: '',
        totalLabourHrs: '',
        
        itemType: 'Custom Item',
        manufacturerName: '',
        vendor: '',
    },
}
